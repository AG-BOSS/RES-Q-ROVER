// Automated Phase 2D Verification Test for RES-Q ROVER
// Tests Zone Intelligence classification, probability visualization rules, hazard separation, unresolved state, and reset integrity

import { roverEngine } from '../src/simulation/roverEngine';
import { createEarthquakeGrid, createFloodGrid } from '../src/simulation/disasterEnvironment';
import { Zone } from '../src/types/simulation';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('====================================================');
console.log('🧪 PHASE 2D AUTOMATED VERIFICATION: PROBABILITY + HAZARD + UNRESOLVED');
console.log('====================================================\n');

// ----------------------------------------------------
// TEST 1: Unsearched Zones & Zero Fake Probability
// ----------------------------------------------------
console.log('--- TEST 1: Unsearched Zones Display Zero Fake Probability ---');
roverEngine.resetSimulation();
roverEngine.setDisasterMode('EARTHQUAKE');

let snapshot = roverEngine.getSnapshot();
const unsearchedAccessible = snapshot.grid.flat().filter(z => z.isAccessible && z.searchStatus === 'UNSEARCHED');

assert(unsearchedAccessible.length > 0, 'Unsearched accessible zones exist initially');
unsearchedAccessible.forEach(z => {
  // Verify that an unsearched zone does NOT have an assessed survivor probability exposed to the UI
  assert(z.survivorAssessment === undefined, `Unsearched zone ${z.id} has no survivorAssessment`);
  assert(z.deepScanResult === undefined, `Unsearched zone ${z.id} has no deepScanResult`);
  assert(z.finalProbability === undefined, `Unsearched zone ${z.id} has no finalProbability`);
});

// ----------------------------------------------------
// TEST 2: Hazard Status Separate from Survivor Probability
// ----------------------------------------------------
console.log('\n--- TEST 2: Hazard Status Separate from Survivor Probability ---');
const eqGrid = createEarthquakeGrid();
const zoneF4 = eqGrid.flat().find(z => z.id === 'F4')!; // F4 (Gas leak hazard)
assert(zoneF4 !== undefined, 'Found zone F4');
assert(zoneF4.hazardScore >= 70, 'F4 is high hazard (gas leak >= 70)');
assert(zoneF4.hasSurvivor === false, 'F4 is NOT a survivor zone — hazard does NOT imply survivor');

const zoneB4 = eqGrid.flat().find(z => z.id === 'B4')!; // B4 (Collapsed slab blocked)
assert(zoneB4 !== undefined, 'Found zone B4');
assert(zoneB4.isAccessible === false, 'B4 is impassable/blocked');
assert(zoneB4.hazardScore >= 70, 'B4 has high hazard rating');

// ----------------------------------------------------
// TEST 3: Flood Mode Integrity & Deep Water Restrictions
// ----------------------------------------------------
console.log('\n--- TEST 3: Flood Mode Restrictions & Inaccessible Channels ---');
const floodGrid = createFloodGrid();
const floodAll = floodGrid.flat();
const deepWaterZones = floodAll.filter(z => z.terrainType === 'WATER_DEEP');

assert(deepWaterZones.length > 0, 'Flood grid has deep water zones');
deepWaterZones.forEach(z => {
  assert(z.isAccessible === false, `Deep water zone ${z.id} is strictly inaccessible`);
  assert(z.hazardScore >= 70, `Deep water zone ${z.id} is high hazard`);
});

// ----------------------------------------------------
// TEST 4: Traversal to True Survivor (C3) -> DEEP-SCANNED CANDIDATE
// ----------------------------------------------------
console.log('\n--- TEST 4: Earthquake C3 Confirmed as DEEP-SCANNED CANDIDATE ---');
roverEngine.resetSimulation();
roverEngine.setDisasterMode('EARTHQUAKE');
roverEngine.start();

let ticks = 0;
let c3Scanned = false;

while (ticks < 1000 && !c3Scanned) {
  roverEngine.stepOnce();
  snapshot = roverEngine.getSnapshot();
  ticks++;

  const c3Zone = snapshot.grid[2][2];
  if (c3Zone.deepScanResult && c3Zone.searchStatus === 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE') {
    c3Scanned = true;
    console.log(`  ✓ Rover completed Deep Scan on C3 at tick ${ticks}`);
    assert(c3Zone.deepScanResult.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE', 'C3 status is HIGH-CONFIDENCE SURVIVOR CANDIDATE');
    assert(c3Zone.finalProbability !== undefined && c3Zone.finalProbability >= 75, 'C3 final probability reaches >= 75%');
    assert(c3Zone.searchStatus === 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE', 'C3 searchStatus updated to HIGH_CONFIDENCE_SURVIVOR_CANDIDATE');
  }
}
assert(c3Scanned, 'C3 was reached and identified as HIGH-CONFIDENCE SURVIVOR CANDIDATE');

// ----------------------------------------------------
// TEST 5: Decoy Sector (B2) -> UNRESOLVED State
// ----------------------------------------------------
console.log('\n--- TEST 5: Earthquake B2 Traversal & UNRESOLVED Classification ---');
// Continue running simulation until B2 is assessed or deep-scanned
let b2Evaluated = false;
ticks = 0;

while (ticks < 1500 && !b2Evaluated && snapshot.state !== 'COMPLETE') {
  roverEngine.stepOnce();
  snapshot = roverEngine.getSnapshot();
  ticks++;

  const b2Zone = snapshot.grid[1][1];
  if (b2Zone.deepScanResult || b2Zone.searchStatus === 'UNRESOLVED') {
    b2Evaluated = true;
    console.log(`  ✓ B2 evaluated at tick ${ticks}: status=${b2Zone.searchStatus}`);
    assert(
      b2Zone.searchStatus === 'UNRESOLVED' || b2Zone.deepScanResult?.status === 'UNRESOLVED ZONE',
      'B2 classified as UNRESOLVED'
    );
  }
}

// ----------------------------------------------------
// TEST 6: Zone Intelligence Calculations
// ----------------------------------------------------
console.log('\n--- TEST 6: Dynamic Zone Intelligence Calculation ---');
const all = snapshot.grid.flat();
const accessible = all.filter(z => z.isAccessible);
const searched = accessible.filter(z => z.searchStatus !== 'UNSEARCHED');

const highProbCount = searched.filter(z => {
  const p = z.finalProbability ?? z.survivorAssessment?.survivorProbability ?? 0;
  return p >= 70;
}).length;

const deepScannedCandidatesCount = searched.filter(
  z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
).length;

const unresolvedCount = searched.filter(
  z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE'
).length;

const hazardCount = all.filter(z => z.hazardScore >= 70).length;

console.log(`  Zone Intelligence Metrics:`);
console.log(`    - High-probability zones: ${highProbCount}`);
console.log(`    - Deep-scanned candidates: ${deepScannedCandidatesCount}`);
console.log(`    - Unresolved zones: ${unresolvedCount}`);
console.log(`    - Hazard zones: ${hazardCount}`);
console.log(`    - Searched accessible: ${searched.length} / ${accessible.length}`);

assert(deepScannedCandidatesCount >= 1, 'At least 1 candidate confirmed (C3)');
assert(highProbCount >= 1, 'At least 1 high probability zone recorded');
assert(hazardCount >= 1, 'Hazard zones properly counted');
assert(searched.length > 0, 'Searched zones metric is positive');

// ----------------------------------------------------
// TEST 7: Simulation Reset Integrity
// ----------------------------------------------------
console.log('\n--- TEST 7: Reset Clears All Derived Zone Intelligence ---');
roverEngine.resetSimulation();
snapshot = roverEngine.getSnapshot();

const resetAll = snapshot.grid.flat();
const resetAccessible = resetAll.filter(z => z.isAccessible);
const resetSearched = resetAccessible.filter(z => z.searchStatus !== 'UNSEARCHED');
const resetCandidates = resetAccessible.filter(z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE');
const resetUnresolved = resetAccessible.filter(z => z.searchStatus === 'UNRESOLVED');

assert(snapshot.state === 'IDLE', 'Engine state is IDLE');
assert(snapshot.metrics.totalDistanceMeters === 0, 'Distance reset to 0 m');
assert(resetSearched.length === 1, 'Only origin zone A1 searched after reset');
assert(resetCandidates.length === 0, '0 candidates after reset');
assert(resetUnresolved.length === 0, '0 unresolved zones after reset');

console.log('\n====================================================');
console.log('🎉 ALL PHASE 2D VERIFICATION TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
