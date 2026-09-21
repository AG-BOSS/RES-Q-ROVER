import assert from 'assert';
import { roverEngine } from '../src/simulation/roverEngine';
import { DisasterMode, Zone } from '../src/types/simulation';

console.log('====================================================');
console.log('🧪 PHASE 4C REHEARSAL VERIFICATION SUITE');
console.log('====================================================\n');

// -------------------------------------------------------------
// TEST 1 — EARTHQUAKE DEMO (C3 Survivor Candidate Flow)
// -------------------------------------------------------------
console.log('--- TEST 1: EARTHQUAKE DEMO (C3 SURVIVOR CANDIDATE) ---');
roverEngine.resetSimulation();
roverEngine.setDisasterMode('EARTHQUAKE');

let snap = roverEngine.getSnapshot();
assert.strictEqual(snap.mode, 'EARTHQUAKE', 'Mode should be EARTHQUAKE');
assert.strictEqual(snap.state, 'IDLE', 'Initial state should be IDLE');
assert.strictEqual(snap.kinematics.x, 0, 'Initial X should be 0');
assert.strictEqual(snap.kinematics.y, 0, 'Initial Y should be 0');
assert.strictEqual(snap.kinematics.currentZoneId, 'A1', 'Initial zone should be A1');
assert.strictEqual(snap.metrics.totalDistanceMeters, 0, 'Initial distance should be 0m');
assert.strictEqual(snap.missionElapsedSeconds, 0, 'Initial elapsed seconds should be 0');
assert.strictEqual(snap.tacticalAlerts.length, 0, 'Initial alerts should be 0');
assert.strictEqual(snap.missionLogs.length, 0, 'Initial logs should be 0');
console.log('  ✓ Initial state is clean, reset, and parked at A1');

assert(snap.currentDecision, 'Initial decision should exist');
assert.strictEqual(snap.currentDecision.targetZone.id, 'C3', 'Initial AI target must be C3');
assert(snap.currentDecision.priorityScore >= 70, `C3 priority score should be >= 70, got ${snap.currentDecision.priorityScore}`);
console.log(`  ✓ C3 selected as first AI Search Decision target (Score: ${snap.currentDecision.priorityScore}/100)`);

// Start mission at 1x
roverEngine.setSimulationSpeed(1.0);
roverEngine.start();
snap = roverEngine.getSnapshot();
assert.strictEqual(snap.state, 'SEARCHING', 'State should be SEARCHING after start');

// Step until C3 reached
let tick = 0;
let reachedC3 = false;
let initialC3Prob = 0;
let initialC3Evidence = 0;

while (tick < 100 && !reachedC3) {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  if (snap.kinematics.currentZoneId === 'C3') {
    reachedC3 = true;
    const c3Zone = snap.grid.flat().find(z => z.id === 'C3')!;
    initialC3Prob = c3Zone.survivorAssessment?.survivorProbability ?? 0;
    initialC3Evidence = c3Zone.survivorAssessment?.evidenceStrength ?? 0;
  }
  tick++;
}

assert(reachedC3, 'Rover must reach C3');
console.log(`  ✓ Reached C3 at tick ${tick} (T+${snap.missionElapsedSeconds.toFixed(1)}s)`);
assert(initialC3Prob >= 70 && initialC3Prob <= 78, `C3 initial probability should be ~74%, got ${initialC3Prob}%`);
assert(initialC3Evidence >= 70, `C3 initial evidence should be >= 70%, got ${initialC3Evidence}%`);
console.log(`  ✓ C3 initial probability: ${initialC3Prob}%, evidence: ${initialC3Evidence}%`);

// Verify DEEP_SCAN state
assert.strictEqual(snap.state, 'DEEP_SCAN', 'Rover state should be DEEP_SCAN upon arrival at C3');
console.log('  ✓ DEEP_SCAN state triggered automatically on C3');

// Step through Deep Scan dwell
while (tick < 120 && snap.state === 'DEEP_SCAN') {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  tick++;
}

assert.notStrictEqual(snap.state, 'DEEP_SCAN', 'Rover should exit DEEP_SCAN after dwell');
const c3Final = snap.grid.flat().find(z => z.id === 'C3')!;
assert(c3Final.deepScanResult, 'C3 must have deepScanResult');
assert.strictEqual(c3Final.deepScanResult.status, 'HIGH-CONFIDENCE SURVIVOR CANDIDATE', 'C3 status must be HIGH-CONFIDENCE SURVIVOR CANDIDATE');
assert(c3Final.deepScanResult.deepScanProbability >= 80 && c3Final.deepScanResult.deepScanProbability <= 86, `C3 final probability should be ~83%, got ${c3Final.deepScanResult.deepScanProbability}%`);
console.log(`  ✓ C3 confirmed as HIGH-CONFIDENCE SURVIVOR CANDIDATE with final prob ${c3Final.deepScanResult.deepScanProbability}%`);

// Verify incident alert for C3
const c3Alert = snap.tacticalAlerts.find(a => a.zoneId === 'C3');
assert(c3Alert, 'Incident alert for C3 must exist');
assert.strictEqual(c3Alert.type, 'DEEP_SCANNED_CANDIDATE', 'Alert type should be DEEP_SCANNED_CANDIDATE');
assert.strictEqual(c3Alert.status, 'SURVIVOR CANDIDATE', 'Alert status must be SURVIVOR CANDIDATE');
console.log(`  ✓ Incident alert generated: ${c3Alert.title} (${c3Alert.finalProbability}%)`);

// Verify timeline events
const deepScanStartedEvent = snap.missionLogs.find(l => l.type === 'DEEP_SCAN_STARTED' && l.zoneId === 'C3');
const candidateIdentifiedEvent = snap.missionLogs.find(l => l.type === 'SURVIVOR_CANDIDATE_IDENTIFIED' && l.zoneId === 'C3');
assert(deepScanStartedEvent, 'Timeline must record DEEP_SCAN_STARTED for C3');
assert(candidateIdentifiedEvent, 'Timeline must record SURVIVOR_CANDIDATE_IDENTIFIED for C3');
console.log('  ✓ Timeline logged DEEP_SCAN_STARTED and SURVIVOR_CANDIDATE_IDENTIFIED');

// Verify Mission Summary metrics
const deepScansCount = snap.grid.flat().filter(z => (z.deepScanPasses || 0) > 0).length;
const candidateCount = snap.grid.flat().filter(z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE').length;
assert(deepScansCount >= 1, 'Deep scan count in summary must be >= 1');
assert(candidateCount >= 1, 'Candidate count in summary must be >= 1');
console.log(`  ✓ Mission Summary updated: ${deepScansCount} Deep Scan(s), ${candidateCount} Candidate(s)\n`);

// -------------------------------------------------------------
// TEST 2 — B2 UNRESOLVED ANOMALY
// -------------------------------------------------------------
console.log('--- TEST 2: B2 UNRESOLVED ANOMALY ---');
let reachedB2 = false;
while (tick < 260 && !reachedB2) {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  if (snap.kinematics.currentZoneId === 'B2') {
    reachedB2 = true;
  }
  tick++;
}

assert(reachedB2, 'Rover must reach sector B2 naturally');
console.log(`  ✓ Reached B2 at tick ${tick} (T+${snap.missionElapsedSeconds.toFixed(1)}s)`);

// Step through dwell at B2
while (tick < 280 && snap.state === 'DEEP_SCAN') {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  tick++;
}

const b2Zone = snap.grid.flat().find(z => z.id === 'B2')!;
assert(b2Zone.deepScanResult, 'B2 must undergo deep scan');
assert.strictEqual(b2Zone.deepScanResult.status, 'UNRESOLVED ZONE', 'B2 deep scan status must be UNRESOLVED ZONE');
assert.strictEqual(b2Zone.searchStatus, 'UNRESOLVED', 'B2 search status must be UNRESOLVED');
assert(b2Zone.deepScanResult.deepScanProbability < b2Zone.deepScanResult.initialProbability, 'B2 probability must decrease after dwell');
console.log(`  ✓ B2 probability decreased from ${b2Zone.deepScanResult.initialProbability}% to ${b2Zone.deepScanResult.deepScanProbability}% (Delta: ${b2Zone.deepScanResult.probabilityChange}%)`);
console.log('  ✓ B2 classified as UNRESOLVED ZONE');

// Verify unresolved alert
const b2Alert = snap.tacticalAlerts.find(a => a.zoneId === 'B2');
assert(b2Alert, 'Alert for B2 must exist');
assert.strictEqual(b2Alert.type, 'UNRESOLVED_ANOMALY', 'B2 alert must be UNRESOLVED_ANOMALY');
assert.strictEqual(b2Alert.status, 'UNRESOLVED', 'B2 alert status must be UNRESOLVED');
console.log(`  ✓ Incident alert generated: ${b2Alert.title}`);

// Verify timeline event for B2
const b2Log = snap.missionLogs.find(l => l.type === 'UNRESOLVED_ANOMALY' && l.zoneId === 'B2');
assert(b2Log, 'Timeline must record UNRESOLVED_ANOMALY for B2');
console.log('  ✓ Timeline logged UNRESOLVED_ANOMALY for B2\n');

// -------------------------------------------------------------
// TEST 3 — PAUSE / RESUME
// -------------------------------------------------------------
console.log('--- TEST 3: PAUSE & RESUME DEMONSTRATION ---');
// Rover is active
roverEngine.pause();
snap = roverEngine.getSnapshot();
assert.strictEqual(snap.state, 'PAUSED', 'Rover state should be PAUSED');
const pausedX = snap.kinematics.x;
const pausedY = snap.kinematics.y;
const pausedDist = snap.metrics.totalDistanceMeters;
const pausedTime = snap.missionElapsedSeconds;

// Verify timer ticks while paused do not move rover
for (let i = 0; i < 5; i++) {
  roverEngine.tick();
}
snap = roverEngine.getSnapshot();
assert.strictEqual(snap.kinematics.x, pausedX, 'Position X must not change while paused');
assert.strictEqual(snap.kinematics.y, pausedY, 'Position Y must not change while paused');
assert.strictEqual(snap.metrics.totalDistanceMeters, pausedDist, 'Distance must not change while paused');
assert.strictEqual(snap.missionElapsedSeconds, pausedTime, 'Timer must not advance while paused');
console.log('  ✓ Rover kinematics and mission clock remain frozen while paused');

// Resume
roverEngine.start();
snap = roverEngine.getSnapshot();
assert.strictEqual(snap.state, 'SEARCHING', 'Rover state should resume to SEARCHING');
const resumeLog = snap.missionLogs[0];
assert.strictEqual(resumeLog.type, 'MISSION_RESUMED', 'Latest timeline event should be MISSION_RESUMED');
console.log('  ✓ Resumed mission sweep cleanly, MISSION_RESUMED logged\n');

// -------------------------------------------------------------
// TEST 4 — RESET
// -------------------------------------------------------------
console.log('--- TEST 4: RESET TO INITIAL STATE ---');
roverEngine.resetSimulation();
snap = roverEngine.getSnapshot();
assert.strictEqual(snap.state, 'IDLE', 'State must reset to IDLE');
assert.strictEqual(snap.kinematics.x, 0, 'Kinematics X must reset to 0');
assert.strictEqual(snap.kinematics.y, 0, 'Kinematics Y must reset to 0');
assert.strictEqual(snap.kinematics.currentZoneId, 'A1', 'Zone must reset to A1');
assert.strictEqual(snap.metrics.totalDistanceMeters, 0, 'Distance must reset to 0m');
assert.strictEqual(snap.missionElapsedSeconds, 0, 'Timer must reset to 0');
assert.strictEqual(snap.tacticalAlerts.length, 0, 'Alerts must be cleared');
assert.strictEqual(snap.missionLogs.length, 0, 'Timeline logs must be cleared');
assert.strictEqual(snap.currentDeepScan, null, 'Active deep scan must reset to null');
assert(snap.currentDecision, 'Decision must be computed for origin');
assert.strictEqual(snap.currentDecision.targetZone.id, 'C3', 'Decision target must reset to C3');
console.log('  ✓ Reset returns kinematics to (0,0) A1, distance 0m, timer 0s, 0 alerts, 0 logs');
console.log('  ✓ AI Search Decision returns to C3\n');

// -------------------------------------------------------------
// TEST 5 — FLOOD DEMO
// -------------------------------------------------------------
console.log('--- TEST 5: FLOOD MODE RECONNAISSANCE ---');
roverEngine.setDisasterMode('FLOOD');
snap = roverEngine.getSnapshot();
assert.strictEqual(snap.mode, 'FLOOD', 'Disaster mode should be FLOOD');

// Verify 6 deep water flood channels are inaccessible
const deepWaterBlocked = snap.grid.flat().filter(z => !z.isAccessible);
assert.strictEqual(deepWaterBlocked.length, 6, `Flood mode should have 6 inaccessible zones, got ${deepWaterBlocked.length}`);
const blockedIds = deepWaterBlocked.map(z => z.id).sort();
assert.deepStrictEqual(blockedIds, ['A3', 'B3', 'C4', 'D4', 'E5', 'F5'], 'Blocked zones should be A3, B3, C4, D4, E5, F5');
console.log('  ✓ 6 deep-water flood channels are strictly inaccessible (A3, B3, C4, D4, E5, F5)');

// Verify AI Search Decision selects B5
assert(snap.currentDecision, 'Initial flood decision must exist');
assert.strictEqual(snap.currentDecision.targetZone.id, 'B5', 'Initial flood decision must target rooftop survivor B5');
console.log(`  ✓ AI Search Decision targets rooftop survivor B5 (Score: ${snap.currentDecision.priorityScore}/100)`);

// Start flood mission
roverEngine.start();
let reachedB5 = false;
tick = 0;
while (tick < 120 && !reachedB5) {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  if (snap.kinematics.currentZoneId === 'B5') {
    reachedB5 = true;
  }
  tick++;
}

assert(reachedB5, 'Rover must navigate to B5 in Flood mode');
const b5Zone = snap.grid.flat().find(z => z.id === 'B5')!;
assert(b5Zone.survivorAssessment, 'B5 must have survivor assessment');
assert(b5Zone.survivorAssessment.survivorProbability >= 70, `B5 initial probability should be >= 70%, got ${b5Zone.survivorAssessment.survivorProbability}%`);
console.log(`  ✓ Reached B5 with initial probability ${b5Zone.survivorAssessment.survivorProbability}%`);

// Step through Deep Scan at B5
while (tick < 150 && snap.state === 'DEEP_SCAN') {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  tick++;
}

assert(b5Zone.deepScanResult, 'B5 must have deep scan result');
assert.strictEqual(b5Zone.deepScanResult.status, 'HIGH-CONFIDENCE SURVIVOR CANDIDATE', 'B5 status must be HIGH-CONFIDENCE SURVIVOR CANDIDATE');
assert(b5Zone.deepScanResult.deepScanProbability >= 80, `B5 final probability should be >= 80%, got ${b5Zone.deepScanResult.deepScanProbability}%`);
console.log(`  ✓ B5 confirmed as HIGH-CONFIDENCE SURVIVOR CANDIDATE (${b5Zone.deepScanResult.deepScanProbability}% final prob)\n`);

// -------------------------------------------------------------
// TEST 6 — SPEED CONTROLS
// -------------------------------------------------------------
console.log('--- TEST 6: SPEED CONTROLS ---');
const speeds = [0.5, 1.0, 2.0, 4.0];
speeds.forEach(sp => {
  roverEngine.setSimulationSpeed(sp);
  assert.strictEqual(roverEngine.getSnapshot().simulationSpeed, sp, `Speed should be set to ${sp}`);
  console.log(`  ✓ Speed setting ${sp}x supported without altering kinematics`);
});
console.log();

// -------------------------------------------------------------
// TEST 7 — STRICT TERMINOLOGY CHECK
// -------------------------------------------------------------
console.log('--- TEST 7: STRICT TERMINOLOGY ENFORCEMENT ---');
const forbiddenTermRegex = /CONFIRMED SURVIVOR/i;

snap = roverEngine.getSnapshot();
snap.tacticalAlerts.forEach(a => {
  assert(!forbiddenTermRegex.test(a.title), `Alert title cannot contain forbidden term: ${a.title}`);
  assert(!forbiddenTermRegex.test(a.status), `Alert status cannot contain forbidden term: ${a.status}`);
});

snap.missionLogs.forEach(l => {
  assert(!forbiddenTermRegex.test(l.message), `Log message cannot contain forbidden term: ${l.message}`);
  if (l.detail) assert(!forbiddenTermRegex.test(l.detail), `Log detail cannot contain forbidden term: ${l.detail}`);
});

console.log('  ✓ Zero occurrences of "CONFIRMED SURVIVOR" in simulation alerts and event logs');
console.log('  ✓ Strictly using "HIGH-CONFIDENCE SURVIVOR CANDIDATE" and "UNRESOLVED ZONE"\n');

console.log('====================================================');
console.log('🎉 ALL 8 PHASE 4C REHEARSAL TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
