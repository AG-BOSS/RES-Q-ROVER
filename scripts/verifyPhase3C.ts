// Automated Phase 3C Verification Test for RES-Q ROVER
// Tests Mission Timeline & Event Log:
// 1. Operational Event Types Generation (MISSION_STARTED, ZONE_ENTERED, SENSOR_ANOMALY, HIGH_PROBABILITY_ZONE, DEEP_SCAN_STARTED, SURVIVOR_CANDIDATE_IDENTIFIED, UNRESOLVED_ANOMALY, HIGH_HAZARD, MISSION_PAUSED, MISSION_RESUMED, MISSION_COMPLETED)
// 2. Data Attributes (type, zoneId, relativeSeconds, message, probability, hazardScore)
// 3. Elimination of old event types (0 INFO, 0 SCAN, 0 ALERT, 0 PRIORITY)
// 4. Chronological order
// 5. Strict Terminology Verification (0 'CONFIRMED SURVIVOR')
// 6. Reset Clears Logs

import { roverEngine } from '../src/simulation/roverEngine';
import { MissionEventType } from '../src/types/simulation';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('====================================================');
console.log('🧪 PHASE 3C AUTOMATED VERIFICATION: MISSION TIMELINE');
console.log('====================================================\n');

// ----------------------------------------------------
// TEST 1: Initial State & Reset
// ----------------------------------------------------
console.log('--- TEST 1: Initial State & Reset Integrity ---');
roverEngine.resetSimulation();
let snapshot = roverEngine.getSnapshot();
assert(Array.isArray(snapshot.missionLogs), 'missionLogs is an array');
assert(snapshot.missionLogs.length === 0, 'missionLogs is empty upon reset');

// ----------------------------------------------------
// TEST 2: Start, Pause, Resume Lifecycle Events
// ----------------------------------------------------
console.log('\n--- TEST 2: Mission Lifecycle Events ---');
roverEngine.setDisasterMode('EARTHQUAKE');
roverEngine.start();

snapshot = roverEngine.getSnapshot();
const startLog = snapshot.missionLogs.find(l => l.type === 'MISSION_STARTED');
assert(!!startLog, 'MISSION_STARTED event emitted upon start');
console.log(`  ✓ MISSION_STARTED: "${startLog?.message}" at T+${startLog?.relativeSeconds}s`);

roverEngine.pause();
snapshot = roverEngine.getSnapshot();
const pauseLog = snapshot.missionLogs.find(l => l.type === 'MISSION_PAUSED');
assert(!!pauseLog, 'MISSION_PAUSED event emitted upon pause');
console.log(`  ✓ MISSION_PAUSED: "${pauseLog?.message}" at T+${pauseLog?.relativeSeconds}s`);

roverEngine.start();
snapshot = roverEngine.getSnapshot();
const resumeLog = snapshot.missionLogs.find(l => l.type === 'MISSION_RESUMED');
assert(!!resumeLog, 'MISSION_RESUMED event emitted upon resume');
console.log(`  ✓ MISSION_RESUMED: "${resumeLog?.message}" at T+${resumeLog?.relativeSeconds}s`);

// ----------------------------------------------------
// TEST 3: Full Exploration & Operational Events Generation
// ----------------------------------------------------
console.log('\n--- TEST 3: Operational Event Generation During Search ---');
for (let step = 0; step < 1200; step++) {
  roverEngine.stepOnce();
  const currentSnap = roverEngine.getSnapshot();
  if (currentSnap.state === 'COMPLETE') break;
}

snapshot = roverEngine.getSnapshot();
const logs = snapshot.missionLogs;
console.log(`  Captured ${logs.length} mission events during mission`);

const typesPresent = new Set(logs.map(l => l.type));
console.log('  Event types generated:', Array.from(typesPresent).join(', '));

// Verify ZONE_ENTERED
const zoneEntered = logs.filter(l => l.type === 'ZONE_ENTERED');
assert(zoneEntered.length > 0, `Generated ${zoneEntered.length} ZONE_ENTERED events`);
assert(!!zoneEntered[0].zoneId, 'ZONE_ENTERED includes zoneId');
assert(zoneEntered[0].probability !== undefined, 'ZONE_ENTERED includes probability');

// Verify SENSOR_ANOMALY
const sensorAnomalies = logs.filter(l => l.type === 'SENSOR_ANOMALY');
assert(sensorAnomalies.length > 0, `Generated ${sensorAnomalies.length} SENSOR_ANOMALY events`);
console.log(`  ✓ Sample SENSOR_ANOMALY: [${sensorAnomalies[0].zoneId}] ${sensorAnomalies[0].message} (${sensorAnomalies[0].detail})`);

// Verify HIGH_PROBABILITY_ZONE
const highProbEvents = logs.filter(l => l.type === 'HIGH_PROBABILITY_ZONE');
assert(highProbEvents.length > 0, `Generated ${highProbEvents.length} HIGH_PROBABILITY_ZONE events`);
highProbEvents.forEach(e => {
  assert((e.probability ?? 0) >= 70, `High prob event probability >= 70% (was ${e.probability}%)`);
});

// Verify DEEP_SCAN_STARTED
const deepScanStarted = logs.filter(l => l.type === 'DEEP_SCAN_STARTED');
assert(deepScanStarted.length > 0, `Generated ${deepScanStarted.length} DEEP_SCAN_STARTED events`);

// Verify SURVIVOR_CANDIDATE_IDENTIFIED
const candidates = logs.filter(l => l.type === 'SURVIVOR_CANDIDATE_IDENTIFIED');
assert(candidates.length > 0, `Generated ${candidates.length} SURVIVOR_CANDIDATE_IDENTIFIED events`);
candidates.forEach(c => {
  assert((c.probability ?? 0) >= 75, `Candidate event probability >= 75% (was ${c.probability}%)`);
  console.log(`  ✓ SURVIVOR_CANDIDATE_IDENTIFIED: [${c.zoneId}] Prob: ${c.probability}%`);
});

// Verify UNRESOLVED_ANOMALY
const unresolvedEvents = logs.filter(l => l.type === 'UNRESOLVED_ANOMALY');
assert(unresolvedEvents.length > 0, `Generated ${unresolvedEvents.length} UNRESOLVED_ANOMALY events`);
console.log(`  ✓ UNRESOLVED_ANOMALY: [${unresolvedEvents[0].zoneId}] Prob: ${unresolvedEvents[0].probability}%`);

// Verify HIGH_HAZARD
const hazardEvents = logs.filter(l => l.type === 'HIGH_HAZARD');
assert(hazardEvents.length > 0, `Generated ${hazardEvents.length} HIGH_HAZARD events`);
hazardEvents.forEach(h => {
  assert((h.hazardScore ?? 0) >= 70, `Hazard score >= 70 (was ${h.hazardScore})`);
});

// ----------------------------------------------------
// TEST 4: Elimination of Old Event Types
// ----------------------------------------------------
console.log('\n--- TEST 4: Elimination of Deprecated Event Types ---');
const forbiddenTypes = ['INFO', 'SCAN', 'ALERT', 'PRIORITY', 'CONFIRMATION', 'DEEP_SCAN'];
for (const forbidden of forbiddenTypes) {
  const count = logs.filter(l => l.type === forbidden).length;
  assert(count === 0, `0 events of deprecated type "${forbidden}" (found: ${count})`);
}
console.log('  ✓ All deprecated event types successfully eliminated');

// ----------------------------------------------------
// TEST 5: Strict Terminology Verification
// ----------------------------------------------------
console.log('\n--- TEST 5: Strict Terminology Verification ---');
const forbiddenTermRegex = /CONFIRMED SURVIVOR/i;

logs.forEach(l => {
  assert(!forbiddenTermRegex.test(l.message), `Log message does not contain "CONFIRMED SURVIVOR": "${l.message}"`);
  if (l.detail) {
    assert(!forbiddenTermRegex.test(l.detail), `Log detail does not contain "CONFIRMED SURVIVOR": "${l.detail}"`);
  }
});
console.log('  ✓ Verified 0 occurrences of "CONFIRMED SURVIVOR" across all logs');

// ----------------------------------------------------
// TEST 6: Chronological Ordering & Timestamp Consistency
// ----------------------------------------------------
console.log('\n--- TEST 6: Chronological Ordering & Timestamps ---');
// Mission logs are prepended (newest at index 0, oldest at end)
for (let i = 0; i < logs.length - 1; i++) {
  assert(
    logs[i].relativeSeconds >= logs[i + 1].relativeSeconds,
    `Logs are chronologically ordered (index ${i} T+${logs[i].relativeSeconds}s >= index ${i + 1} T+${logs[i + 1].relativeSeconds}s)`
  );
}
console.log('  ✓ Monotonic chronological ordering verified');

// ----------------------------------------------------
// TEST 7: Mission Reset
// ----------------------------------------------------
console.log('\n--- TEST 7: Reset Clears Mission Logs ---');
roverEngine.resetSimulation();
const resetSnap = roverEngine.getSnapshot();
assert(resetSnap.missionLogs.length === 0, 'Reset clears all missionLogs');

console.log('\n====================================================');
console.log('🎉 ALL PHASE 3C VERIFICATION TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
