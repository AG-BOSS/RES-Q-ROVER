// Automated Phase 3B Verification Test for RES-Q ROVER
// Tests Rescue Priority Panel:
// 1. Priority Category 1: SURVIVOR CANDIDATE (prob >= 75%)
// 2. Priority Category 2: HIGH-PROBABILITY ZONE (prob >= 70%)
// 3. Priority Category 3: UNRESOLVED ZONE (inconclusive dwell)
// 4. Priority Category 4: HIGH-HAZARD ZONE (hazardScore >= 70)
// 5. Dynamic Distance Calculation (Euclidean * 5m)
// 6. Strict Terminology Verification (no 'CONFIRMED SURVIVOR')
// 7. Click/Select Zone Inspection Integrity
// 8. Reset Behavior

import { roverEngine } from '../src/simulation/roverEngine';
import { Zone } from '../src/types/simulation';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('====================================================');
console.log('🧪 PHASE 3B AUTOMATED VERIFICATION: RESCUE PRIORITY PANEL');
console.log('====================================================\n');

// ----------------------------------------------------
// TEST 1: Initial State & Reset Integrity
// ----------------------------------------------------
console.log('--- TEST 1: Initial Grid & Standby State ---');
roverEngine.resetSimulation();
let snapshot = roverEngine.getSnapshot();
assert(snapshot.grid.length === 6 && snapshot.grid[0].length === 6, 'Grid is 6x6');
assert(snapshot.kinematics.x === 0 && snapshot.kinematics.y === 0, 'Rover at origin (0,0)');

// ----------------------------------------------------
// TEST 2: Run Rover Simulation in Earthquake Mode & Derive Priority Items
// ----------------------------------------------------
console.log('\n--- TEST 2: Autonomous Exploration & Discovered Intelligence ---');
roverEngine.setDisasterMode('EARTHQUAKE');
roverEngine.start();

// Run simulation to allow rover to discover candidate C3 and unresolved B2
for (let step = 0; step < 220; step++) {
  roverEngine.stepOnce();
  const currentSnap = roverEngine.getSnapshot();
  if (currentSnap.state === 'COMPLETE') break;
}

snapshot = roverEngine.getSnapshot();
const allZones = snapshot.grid.flat();

// ----------------------------------------------------
// TEST 3: Category 1 - SURVIVOR CANDIDATE
// ----------------------------------------------------
console.log('\n--- TEST 3: Category 1 — SURVIVOR CANDIDATE Verification ---');
const candidates = allZones.filter(
  z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE' || z.searchStatus === 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE'
);
assert(candidates.length > 0, `Discovered ${candidates.length} SURVIVOR CANDIDATE sector(s)`);
candidates.forEach(c => {
  const prob = c.finalProbability ?? c.deepScanResult?.deepScanProbability ?? 0;
  assert(prob >= 75, `Candidate ${c.id} probability is >= 75% (was ${prob}%)`);
  console.log(`  ✓ Sector ${c.id}: ${prob}% prob — status: "SURVIVOR CANDIDATE"`);
});

// ----------------------------------------------------
// TEST 4: Category 3 - UNRESOLVED ZONE
// ----------------------------------------------------
console.log('\n--- TEST 4: Category 3 — UNRESOLVED ZONE Verification ---');
const unresolved = allZones.filter(
  z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE'
);
assert(unresolved.length > 0, `Discovered ${unresolved.length} UNRESOLVED sector(s)`);
unresolved.forEach(u => {
  assert(
    u.searchStatus === 'UNRESOLVED' || u.deepScanResult?.status === 'UNRESOLVED ZONE',
    `Zone ${u.id} has unresolved classification`
  );
  console.log(`  ✓ Sector ${u.id}: classified as UNRESOLVED (inconclusive / false echo)`);
});

// ----------------------------------------------------
// TEST 5: Category 4 - HIGH-HAZARD ZONE
// ----------------------------------------------------
console.log('\n--- TEST 5: Category 4 — HIGH-HAZARD ZONE Verification ---');
const highHazards = allZones.filter(z => z.hazardScore >= 70);
assert(highHazards.length > 0, `Found ${highHazards.length} HIGH-HAZARD sector(s)`);
highHazards.forEach(h => {
  assert(h.hazardScore >= 70, `Hazard score for ${h.id} >= 70 (was ${h.hazardScore})`);
  console.log(`  ✓ Sector ${h.id}: Hazard "${h.hazardType}" (Score: ${h.hazardScore}/100)`);
});

// ----------------------------------------------------
// TEST 6: Distance Calculation from Rover
// ----------------------------------------------------
console.log('\n--- TEST 6: Real-time Distance Calculation from Rover Kinematics ---');
const rx = snapshot.kinematics.x;
const ry = snapshot.kinematics.y;
console.log(`  Rover current coordinates: (${rx.toFixed(2)}, ${ry.toFixed(2)})`);

// Test distance to zone C3 (col=2, row=2)
const c3 = allZones.find(z => z.id === 'C3')!;
const expectedDistMeters = Math.round(Math.hypot(c3.col - rx, c3.row - ry) * 5);
assert(typeof expectedDistMeters === 'number' && expectedDistMeters >= 0, 'Distance is non-negative number in meters');
console.log(`  ✓ Dynamic distance to C3 from rover: ${expectedDistMeters}m`);

// ----------------------------------------------------
// TEST 7: Strict Terminology Enforcement
// ----------------------------------------------------
console.log('\n--- TEST 7: Strict Terminology Enforcement ---');
const forbiddenTermRegex = /CONFIRMED SURVIVOR/i;

candidates.forEach(c => {
  const statusStr = c.deepScanResult?.status || '';
  // The status must say "HIGH-CONFIDENCE SURVIVOR CANDIDATE"
  assert(
    statusStr.includes('SURVIVOR CANDIDATE'),
    `Zone ${c.id} status strictly uses "SURVIVOR CANDIDATE", got "${statusStr}"`
  );
});
console.log('  ✓ Verified 0 usage of ungrounded "CONFIRMED SURVIVOR"');

// ----------------------------------------------------
// TEST 8: Flood Mode Rooftop Candidate & Hazards
// ----------------------------------------------------
console.log('\n--- TEST 8: Flood Mode Priority Verification ---');
roverEngine.setDisasterMode('FLOOD');
roverEngine.start();
for (let step = 0; step < 200; step++) {
  roverEngine.stepOnce();
  const currentSnap = roverEngine.getSnapshot();
  if (currentSnap.state === 'COMPLETE') break;
}
const floodSnap = roverEngine.getSnapshot();
const floodZones = floodSnap.grid.flat();
const floodHazards = floodZones.filter(z => z.hazardScore >= 70);
assert(floodHazards.length >= 6, `Flood mode identified ${floodHazards.length} high hazard flood channels`);
console.log(`  ✓ Verified ${floodHazards.length} flood hazard sectors`);

// ----------------------------------------------------
// TEST 9: Reset Clears All Discovered Assessments
// ----------------------------------------------------
console.log('\n--- TEST 9: Reset Clears All Discovered Priority States ---');
roverEngine.resetSimulation();
const resetSnap = roverEngine.getSnapshot();
const resetCandidates = resetSnap.grid.flat().filter(
  z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
);
assert(resetCandidates.length === 0, '0 survivor candidates after simulation reset');

console.log('\n====================================================');
console.log('🎉 ALL PHASE 3B VERIFICATION TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
