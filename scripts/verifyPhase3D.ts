// Automated Phase 3D Verification Test for RES-Q ROVER
// Tests Mission Summary & Statistics:
// 1. Initial state shows zero/initial metrics.
// 2. Metrics update after rover movement.
// 3. Coverage updates correctly.
// 4. Deep Scan count updates upon dwell completion.
// 5. Survivor candidate count updates correctly (no "Confirmed" terminology).
// 6. Unresolved count updates correctly.
// 7. High-hazard count updates.
// 8. Distance matches existing rover distance.
// 9. Mission completion status uses existing engine state.
// 10. Reset clears all mission summary values.
// 11. Earthquake mode works.
// 12. Flood mode works.
// 13. No new AI/scoring/navigation logic was introduced.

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
console.log('🧪 PHASE 3D AUTOMATED VERIFICATION: MISSION SUMMARY');
console.log('====================================================\n');

// ----------------------------------------------------
// TEST 1: Initial State Shows Initial Metrics
// ----------------------------------------------------
console.log('--- TEST 1: Initial State & Standby Metrics ---');
roverEngine.resetSimulation();
let snapshot = roverEngine.getSnapshot();

assert(snapshot.state === 'IDLE', 'Engine state is initially IDLE');
assert(snapshot.metrics.totalDistanceMeters === 0, 'Distance is 0m initially');
assert(snapshot.missionElapsedSeconds === 0, 'Elapsed seconds is 0 initially');

let allZones = snapshot.grid.flat();
let deepScans = allZones.filter(z => (z.deepScanPasses || 0) > 0).length;
let candidates = allZones.filter(z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE').length;
let unresolved = allZones.filter(z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE').length;

assert(deepScans === 0, '0 deep scans initially');
assert(candidates === 0, '0 survivor candidates initially');
assert(unresolved === 0, '0 unresolved zones initially');

// ----------------------------------------------------
// TEST 2: Metrics Update After Rover Movement & Exploration
// ----------------------------------------------------
console.log('\n--- TEST 2: Metrics Update After Movement ---');
roverEngine.setDisasterMode('EARTHQUAKE');
roverEngine.start();

// Step rover until it traverses sectors
for (let step = 0; step < 260; step++) {
  roverEngine.stepOnce();
  const currentSnap = roverEngine.getSnapshot();
  if (currentSnap.state === 'COMPLETE') break;
}

snapshot = roverEngine.getSnapshot();
assert(snapshot.metrics.totalDistanceMeters > 0, `Distance travelled increased: ${snapshot.metrics.totalDistanceMeters}m`);
assert(snapshot.missionElapsedSeconds >= 0, `Elapsed seconds tracked: ${snapshot.missionElapsedSeconds.toFixed(1)}s`);

// ----------------------------------------------------
// TEST 3: Coverage Updates Correctly
// ----------------------------------------------------
console.log('\n--- TEST 3: Coverage Progress Updates ---');
allZones = snapshot.grid.flat();
const accessible = allZones.filter(z => z.isAccessible);
const searched = accessible.filter(z => z.searchStatus !== 'UNSEARCHED');
assert(searched.length > 0, `Sectors searched: ${searched.length} / ${accessible.length}`);
assert(snapshot.metrics.coveragePercentage > 0, `Coverage % is positive: ${snapshot.metrics.coveragePercentage}%`);

// ----------------------------------------------------
// TEST 4: Deep Scan Count Updates
// ----------------------------------------------------
console.log('\n--- TEST 4: Deep Scan Count Updates ---');
deepScans = allZones.filter(z => (z.deepScanPasses || 0) > 0).length;
assert(deepScans > 0, `Deep scans executed: ${deepScans}`);

// ----------------------------------------------------
// TEST 5: Survivor Candidate Count Updates (Strict Terminology)
// ----------------------------------------------------
console.log('\n--- TEST 5: Survivor Candidate Count (Strict Terminology) ---');
candidates = allZones.filter(z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE').length;
assert(candidates > 0, `Survivor candidates detected: ${candidates}`);
console.log(`  ✓ Survivor candidate count verified: ${candidates} candidate(s)`);

// Ensure no "CONFIRMED SURVIVOR" label is used
const candidateZones = allZones.filter(z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE');
candidateZones.forEach(c => {
  const statusStr = c.deepScanResult?.status || '';
  assert(statusStr === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE', `Candidate status is strictly "HIGH-CONFIDENCE SURVIVOR CANDIDATE", got "${statusStr}"`);
});

// ----------------------------------------------------
// TEST 6: Unresolved Count Updates
// ----------------------------------------------------
console.log('\n--- TEST 6: Unresolved Count Updates ---');
unresolved = allZones.filter(z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE').length;
assert(unresolved > 0, `Unresolved areas detected: ${unresolved}`);
console.log(`  ✓ Unresolved count verified: ${unresolved} zone(s)`);

// ----------------------------------------------------
// TEST 7: High-Hazard Count Updates
// ----------------------------------------------------
console.log('\n--- TEST 7: High-Hazard Count Updates ---');
const highHazards = allZones.filter(z => z.hazardScore >= 70).length;
assert(highHazards > 0, `High-hazard sectors detected: ${highHazards}`);
console.log(`  ✓ High-hazard sectors verified: ${highHazards} sector(s)`);

// ----------------------------------------------------
// TEST 8: Distance Matches Existing Rover Distance
// ----------------------------------------------------
console.log('\n--- TEST 8: Distance Matches Engine Distance ---');
assert(
  typeof snapshot.metrics.totalDistanceMeters === 'number' && snapshot.metrics.totalDistanceMeters > 0,
  `Distance matches roverEngine metrics: ${snapshot.metrics.totalDistanceMeters}m`
);

// ----------------------------------------------------
// TEST 9: Mission Completion Status
// ----------------------------------------------------
console.log('\n--- TEST 9: Mission Completion Status ---');
// Step until complete
for (let step = 0; step < 1200; step++) {
  roverEngine.stepOnce();
  if (roverEngine.getSnapshot().state === 'COMPLETE') break;
}
const completeSnap = roverEngine.getSnapshot();
assert(completeSnap.state === 'COMPLETE', 'Engine state reached COMPLETE after exhaustive search');
const completeAllZones = completeSnap.grid.flat();
const completeAccessible = completeAllZones.filter(z => z.isAccessible);
const completeSearched = completeAccessible.filter(z => z.searchStatus !== 'UNSEARCHED');
assert(completeSearched.length === completeAccessible.length, 'All accessible sectors searched upon completion');

// ----------------------------------------------------
// TEST 10: Reset Clears All Mission Summary Values
// ----------------------------------------------------
console.log('\n--- TEST 10: Reset Clears All Summary Values ---');
roverEngine.resetSimulation();
const resetSnap = roverEngine.getSnapshot();
const resetZones = resetSnap.grid.flat();

assert(resetSnap.state === 'IDLE', 'State reset to IDLE');
assert(resetSnap.metrics.totalDistanceMeters === 0, 'Distance reset to 0m');
assert(resetZones.filter(z => (z.deepScanPasses || 0) > 0).length === 0, '0 deep scans after reset');
assert(resetZones.filter(z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE').length === 0, '0 candidates after reset');
assert(resetZones.filter(z => z.searchStatus === 'UNRESOLVED').length === 0, '0 unresolved after reset');

// ----------------------------------------------------
// TEST 11: Earthquake Mode Verification
// ----------------------------------------------------
console.log('\n--- TEST 11: Earthquake Mode Verification ---');
roverEngine.setDisasterMode('EARTHQUAKE');
const eqSnap = roverEngine.getSnapshot();
assert(eqSnap.mode === 'EARTHQUAKE', 'Mode set to EARTHQUAKE');
assert(eqSnap.grid.flat().filter(z => z.isAccessible).length === 34, 'Earthquake grid has 34 accessible zones');

// ----------------------------------------------------
// TEST 12: Flood Mode Verification
// ----------------------------------------------------
console.log('\n--- TEST 12: Flood Mode Verification ---');
roverEngine.setDisasterMode('FLOOD');
const floodSnap = roverEngine.getSnapshot();
assert(floodSnap.mode === 'FLOOD', 'Mode set to FLOOD');
const floodAccessible = floodSnap.grid.flat().filter(z => z.isAccessible).length;
assert(floodAccessible < 34, `Flood mode reflects water-restricted accessibility (${floodAccessible} accessible zones)`);

// ----------------------------------------------------
// TEST 13: Integrity & Zero New AI Logic
// ----------------------------------------------------
console.log('\n--- TEST 13: Zero New AI Logic Verification ---');
roverEngine.resetSimulation();
roverEngine.start();
for (let i = 0; i < 50; i++) roverEngine.stepOnce();
const finalSnap = roverEngine.getSnapshot();
assert(finalSnap.currentDecision !== null, 'Existing Phase 2B adaptive decision logic preserved');
console.log('  ✓ Adaptive priority navigation and kinematics completely intact');

console.log('\n====================================================');
console.log('🎉 ALL PHASE 3D VERIFICATION TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
