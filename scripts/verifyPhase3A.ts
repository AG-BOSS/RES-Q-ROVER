// Automated Phase 3A Verification Test for RES-Q ROVER
// Tests Tactical Incident & Rescue Alerts System:
// 1. High-probability survivor zone alert (>= 70%)
// 2. Deep-scanned survivor candidate alert (>= 75%, status 'SURVIVOR CANDIDATE')
// 3. Unresolved anomaly alert
// 4. High-hazard sector alert (hazardScore >= 70)
// 5. Terminology verification (strictly 'SURVIVOR CANDIDATE', no 'CONFIRMED SURVIVOR')
// 6. Alert deduplication & promotion
// 7. Reset behavior

import { roverEngine } from '../src/simulation/roverEngine';
import { IncidentAlertType, TacticalIncidentAlert } from '../src/types/simulation';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('====================================================');
console.log('🧪 PHASE 3A AUTOMATED VERIFICATION: TACTICAL ALERT SYSTEM');
console.log('====================================================\n');

// ----------------------------------------------------
// TEST 1: Initial State & Reset Integrity
// ----------------------------------------------------
console.log('--- TEST 1: Initial State & Reset Integrity ---');
roverEngine.resetSimulation();
let snapshot = roverEngine.getSnapshot();
assert(Array.isArray(snapshot.tacticalAlerts), 'Snapshot includes tacticalAlerts array');
assert(snapshot.tacticalAlerts.length === 0, 'tacticalAlerts is empty upon simulation reset');

// ----------------------------------------------------
// TEST 2: Run Rover Simulation in Earthquake Mode & Collect Alerts
// ----------------------------------------------------
console.log('\n--- TEST 2: Autonomous Exploration & Alert Generation (Earthquake Mode) ---');
roverEngine.setDisasterMode('EARTHQUAKE');
roverEngine.start();

// Advance steps until zones are assessed and deep scans execute
for (let step = 0; step < 250; step++) {
  roverEngine.stepOnce();
  const currentSnap = roverEngine.getSnapshot();
  if (currentSnap.state === 'COMPLETE') break;
}

snapshot = roverEngine.getSnapshot();
console.log(`  Generated ${snapshot.tacticalAlerts.length} tactical incident alerts in Earthquake mode:`);
snapshot.tacticalAlerts.forEach(a => {
  console.log(`    • [${a.type}] ${a.zoneId}: ${a.title} | Status: ${a.status} | Prob: ${a.finalProbability ?? 'N/A'}% | Conf: ${a.confidence ?? 'N/A'} | Hazard: ${a.hazardSeverity ?? 'NONE'}`);
});

assert(snapshot.tacticalAlerts.length > 0, 'Tactical alerts were populated during mission execution');

// ----------------------------------------------------
// TEST 3: Alert Types Verification
// ----------------------------------------------------
console.log('\n--- TEST 3: Alert Types Verification ---');

// Check for deep-scanned candidate or high probability survivor
const candidateAlerts = snapshot.tacticalAlerts.filter(
  a => a.type === 'DEEP_SCANNED_CANDIDATE' || a.type === 'HIGH_PROBABILITY_SURVIVOR'
);
assert(candidateAlerts.length > 0, 'Generated survivor candidate alert(s)');
candidateAlerts.forEach(a => {
  assert(
    a.status === 'SURVIVOR CANDIDATE',
    `Candidate alert status is strictly "SURVIVOR CANDIDATE", got: "${a.status}"`
  );
  if (a.type === 'DEEP_SCANNED_CANDIDATE') {
    assert((a.finalProbability ?? 0) >= 75, `Deep-scanned candidate probability >= 75% (was ${a.finalProbability}%)`);
  } else {
    assert((a.finalProbability ?? 0) >= 70, `High probability survivor alert probability >= 70% (was ${a.finalProbability}%)`);
  }
});

// Check for high-hazard alerts
const hazardAlerts = snapshot.tacticalAlerts.filter(a => a.type === 'HIGH_HAZARD_SECTOR');
if (hazardAlerts.length > 0) {
  assert(hazardAlerts.every(a => a.hazardSeverity === 'HIGH'), 'Hazard alerts have severity = HIGH');
  console.log(`  ✓ Verified ${hazardAlerts.length} HIGH hazard alert(s)`);
}

// Check for unresolved anomaly alert
const unresolvedAlerts = snapshot.tacticalAlerts.filter(a => a.type === 'UNRESOLVED_ANOMALY');
if (unresolvedAlerts.length > 0) {
  assert(unresolvedAlerts.every(a => a.status === 'UNRESOLVED'), 'Unresolved alerts have status = UNRESOLVED');
  console.log(`  ✓ Verified ${unresolvedAlerts.length} unresolved anomaly alert(s)`);
}

// ----------------------------------------------------
// TEST 4: Terminology Constraint Verification
// ----------------------------------------------------
console.log('\n--- TEST 4: Strict Terminology Enforcement ---');
const forbiddenTermRegex = /CONFIRMED SURVIVOR/i;

snapshot.tacticalAlerts.forEach(a => {
  assert(
    !forbiddenTermRegex.test(a.title) && !forbiddenTermRegex.test(a.status),
    `Alert for ${a.zoneId} does NOT use forbidden phrase "CONFIRMED SURVIVOR" (Title: "${a.title}", Status: "${a.status}")`
  );
});
console.log('  ✓ Verified NO alert uses "CONFIRMED SURVIVOR"');

// ----------------------------------------------------
// TEST 5: Alert Deduplication & Upgrade Verification
// ----------------------------------------------------
console.log('\n--- TEST 5: Alert Deduplication & Promotion ---');
// For any given zone, there should NOT be both an initial HIGH_PROBABILITY_SURVIVOR and DEEP_SCANNED_CANDIDATE
const candidateZones = snapshot.tacticalAlerts
  .filter(a => a.type === 'DEEP_SCANNED_CANDIDATE')
  .map(a => a.zoneId);

for (const zId of candidateZones) {
  const hasOldInitial = snapshot.tacticalAlerts.some(
    a => a.zoneId === zId && a.type === 'HIGH_PROBABILITY_SURVIVOR'
  );
  assert(!hasOldInitial, `Zone ${zId} upgraded to DEEP_SCANNED_CANDIDATE cleanly replaced initial preliminary alert`);
}
console.log('  ✓ Alert deduplication and upgrade logic verified');

// ----------------------------------------------------
// TEST 6: Flood Mode Verification
// ----------------------------------------------------
console.log('\n--- TEST 6: Flood Mode Alert Verification ---');
roverEngine.setDisasterMode('FLOOD');
roverEngine.start();
for (let step = 0; step < 200; step++) {
  roverEngine.stepOnce();
  const currentSnap = roverEngine.getSnapshot();
  if (currentSnap.state === 'COMPLETE') break;
}
const floodSnap = roverEngine.getSnapshot();
assert(floodSnap.tacticalAlerts.length > 0, 'Flood mode generated tactical alerts');
console.log(`  ✓ Generated ${floodSnap.tacticalAlerts.length} alerts in Flood mode`);

// ----------------------------------------------------
// TEST 7: Reset Clears All Alerts
// ----------------------------------------------------
console.log('\n--- TEST 7: Reset Clears All Alerts ---');
roverEngine.resetSimulation();
const resetSnap = roverEngine.getSnapshot();
assert(resetSnap.tacticalAlerts.length === 0, 'Reset simulation resets tacticalAlerts to empty array');

console.log('\n====================================================');
console.log('🎉 ALL PHASE 3A VERIFICATION TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
