// Automated Phase 2C Verification Test for RES-Q ROVER
// Tests Deep Scan trigger rules, second-pass sensor re-sampling, confirmation classifications, and roverEngine integration

import { shouldTriggerDeepScan, executeDeepScan } from '../src/ai/deepScan';
import { calculateSurvivorAssessment } from '../src/ai/sensorFusion';
import { createEarthquakeGrid, createFloodGrid, generateZoneSensors } from '../src/simulation/disasterEnvironment';
import { roverEngine } from '../src/simulation/roverEngine';
import { SurvivorAssessment } from '../src/types/simulation';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('====================================================');
console.log('🧪 PHASE 2C AUTOMATED VERIFICATION: DEEP SCAN & CONFIRMATION');
console.log('====================================================\n');

// ----------------------------------------------------
// TEST 1: Trigger Logic (shouldTriggerDeepScan)
// ----------------------------------------------------
console.log('--- TEST 1: Trigger Conditions ---');

const mockHighProb: SurvivorAssessment = {
  zoneId: 'C3',
  survivorProbability: 74,
  evidenceStrength: 60,
  confidence: 'HIGH',
  sensorContributions: { thermal: 25, co2: 15, audio: 20, optical: 5, spatial: 15, ultrasonic: 5, hazardPenalty: 0 },
  dominantSensors: ['thermal', 'audio'],
  heuristicReasons: ['Test reason'],
};

const mockHighEvidence: SurvivorAssessment = {
  zoneId: 'D4',
  survivorProbability: 62,
  evidenceStrength: 68,
  confidence: 'MODERATE',
  sensorContributions: { thermal: 20, co2: 12, audio: 15, optical: 5, spatial: 12, ultrasonic: 5, hazardPenalty: 0 },
  dominantSensors: ['thermal', 'spatial'],
  heuristicReasons: ['Test reason'],
};

const mockLowEvidence: SurvivorAssessment = {
  zoneId: 'A1',
  survivorProbability: 15,
  evidenceStrength: 20,
  confidence: 'LOW',
  sensorContributions: { thermal: 5, co2: 2, audio: 3, optical: 0, spatial: 2, ultrasonic: 0, hazardPenalty: 0 },
  dominantSensors: [],
  heuristicReasons: ['Normal baseline'],
};

assert(shouldTriggerDeepScan(mockHighProb, true, 0) === true, 'Triggers on probability >= 70%');
assert(shouldTriggerDeepScan(mockHighEvidence, true, 0) === true, 'Triggers on evidence strength >= 65%');
assert(shouldTriggerDeepScan(mockLowEvidence, true, 0) === false, 'Rejects low probability & low evidence');
assert(shouldTriggerDeepScan(mockHighProb, false, 0) === false, 'Rejects inaccessible / blocked zones');
assert(shouldTriggerDeepScan(mockHighProb, true, 1) === false, 'Rejects zones that already underwent Deep Scan (passes > 0)');
assert(shouldTriggerDeepScan(null, true, 0) === false, 'Handles null assessment safely');

// ----------------------------------------------------
// TEST 2: Earthquake Mode True Survivor (Zone C3)
// ----------------------------------------------------
console.log('\n--- TEST 2: True Survivor Confirmation at Earthquake C3 ---');
const eqGrid = createEarthquakeGrid();
const zoneC3 = eqGrid[2][2]; // C3
assert(zoneC3.id === 'C3', 'Found zone C3');
assert(zoneC3.hasSurvivor === true, 'C3 has ground-truth survivor');

const c3Sensors = generateZoneSensors('EARTHQUAKE', zoneC3);
const c3InitialAssessment = calculateSurvivorAssessment(c3Sensors, 'EARTHQUAKE', 'C3');

console.log(`  Initial C3 Assessment: Prob=${c3InitialAssessment.survivorProbability}%, Evidence=${c3InitialAssessment.evidenceStrength}%`);
assert(shouldTriggerDeepScan(c3InitialAssessment, zoneC3.isAccessible, 0) === true, 'C3 triggers Deep Scan');

const c3Scan = executeDeepScan(zoneC3, c3Sensors, c3InitialAssessment, 'EARTHQUAKE');
console.log(`  Deep Scan C3 Result: Prob=${c3Scan.result.deepScanProbability}%, Delta=${c3Scan.result.probabilityChange}%, Status=${c3Scan.result.status}`);

assert(c3Scan.result.deepScanProbability >= 75, 'C3 Deep Scan probability reaches >= 75%');
assert(c3Scan.result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE', 'C3 classified as HIGH-CONFIDENCE SURVIVOR CANDIDATE');
assert(c3Scan.result.sensorChanges.thermal.change === 'INCREASED' || c3Scan.result.sensorChanges.thermal.updated >= c3Scan.result.sensorChanges.thermal.initial, 'C3 thermal biometric reinforced');
assert(c3Scan.result.sensorChanges.audio.change === 'INCREASED', 'C3 acoustic harmonics reinforced');

// ----------------------------------------------------
// TEST 3: Earthquake Mode Decoy / False Anomaly (Zone B2)
// ----------------------------------------------------
console.log('\n--- TEST 3: Decoy Rejection at Earthquake B2 ---');
const zoneB2 = eqGrid[1][1]; // B2
assert(zoneB2.id === 'B2', 'Found zone B2');
assert(zoneB2.isDecoyAnomaly === true, 'B2 has simulated decoy anomaly (generator heat)');

const b2Sensors = generateZoneSensors('EARTHQUAKE', zoneB2);
const b2InitialAssessment = calculateSurvivorAssessment(b2Sensors, 'EARTHQUAKE', 'B2');
console.log(`  Initial B2 Assessment: Prob=${b2InitialAssessment.survivorProbability}%, Evidence=${b2InitialAssessment.evidenceStrength}%`);

const b2Scan = executeDeepScan(zoneB2, b2Sensors, b2InitialAssessment, 'EARTHQUAKE');
console.log(`  Deep Scan B2 Result: Prob=${b2Scan.result.deepScanProbability}%, Delta=${b2Scan.result.probabilityChange}%, Status=${b2Scan.result.status}`);

assert(b2Scan.result.status === 'UNRESOLVED ZONE', 'B2 classified as UNRESOLVED ZONE');
assert(b2Scan.result.deepScanProbability < b2Scan.result.initialProbability, 'B2 probability drops after second-pass dwell');
assert(b2Scan.result.sensorChanges.thermal.change === 'DECREASED', 'B2 thermal heat anomaly dissipates upon second-pass dwell');

// ----------------------------------------------------
// TEST 4: Flood Mode Rooftop Survivor (Zone B5)
// ----------------------------------------------------
console.log('\n--- TEST 4: Flood Mode Rooftop Survivor at B5 ---');
const floodGrid = createFloodGrid();
const zoneB5 = floodGrid[4][1]; // B5: row 4, col 1
assert(zoneB5.id === 'B5', 'Found zone B5');
assert(zoneB5.hasSurvivor === true, 'B5 has ground-truth flood survivor');

const b5Sensors = generateZoneSensors('FLOOD', zoneB5);
const b5InitialAssessment = calculateSurvivorAssessment(b5Sensors, 'FLOOD', 'B5');
console.log(`  Initial B5 Assessment: Prob=${b5InitialAssessment.survivorProbability}%, Evidence=${b5InitialAssessment.evidenceStrength}%`);

const b5Scan = executeDeepScan(zoneB5, b5Sensors, b5InitialAssessment, 'FLOOD');
console.log(`  Deep Scan B5 Result: Prob=${b5Scan.result.deepScanProbability}%, Delta=${b5Scan.result.probabilityChange}%, Status=${b5Scan.result.status}`);

assert(b5Scan.result.deepScanProbability >= 75, 'B5 Deep Scan probability reaches >= 75%');
assert(b5Scan.result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE', 'B5 classified as HIGH-CONFIDENCE SURVIVOR CANDIDATE');
assert(b5Scan.result.sensorChanges.camera.change === 'INCREASED', 'B5 camera confidence increased from optical rooftop visibility');

// ----------------------------------------------------
// TEST 5: Integrated Rover Engine Simulation Flow
// ----------------------------------------------------
console.log('\n--- TEST 5: RoverEngine Integrated Simulation Flow ---');

roverEngine.resetSimulation();
roverEngine.setDisasterMode('EARTHQUAKE');
roverEngine.start();

let snap = roverEngine.getSnapshot();
assert(snap.state === 'SEARCHING', 'Simulation starts in SEARCHING state');
assert(snap.currentDecision !== null, 'Initial priority navigation decision generated');

// Step simulation through multiple ticks until rover reaches target
let reachedDeepScan = false;
let ticks = 0;
const maxTicks = 800; // ample time for rover to traverse to high-priority zone

while (ticks < maxTicks && snap.state !== 'COMPLETE') {
  roverEngine.stepOnce();
  snap = roverEngine.getSnapshot();
  ticks++;

  if (snap.state === 'DEEP_SCAN' || snap.isDeepScanning) {
    reachedDeepScan = true;
    console.log(`  ✓ Rover arrived at sector ${snap.currentZone?.id} and triggered DEEP_SCAN dwell! (tick ${ticks})`);
    assert(snap.kinematics.isMoving === false, 'Rover stops moving during deep scan dwell');
    break;
  }
}

assert(reachedDeepScan, 'Rover triggered Deep Scan on a priority sector during simulation');

// Step through the deep scan dwell
roverEngine.stepOnce();
snap = roverEngine.getSnapshot();

assert(snap.currentDeepScan !== null, 'Engine recorded currentDeepScan result');
assert(
  snap.currentDeepScan?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE' ||
  snap.currentDeepScan?.status === 'UNRESOLVED ZONE',
  'Deep scan result has valid classification'
);
assert(snap.state === 'SEARCHING', 'Rover transitions back to SEARCHING after deep scan');
assert(snap.currentDecision !== null, 'Rover selected next search destination after deep scan');

// Test Pause and Resume
roverEngine.pause();
snap = roverEngine.getSnapshot();
assert(snap.isPaused === true, 'Simulation paused successfully');

roverEngine.start();
snap = roverEngine.getSnapshot();
assert(snap.isPaused === false, 'Simulation resumed successfully');

// Test Reset
roverEngine.resetSimulation();
snap = roverEngine.getSnapshot();
assert(snap.state === 'IDLE', 'Simulation reset to IDLE');
assert(snap.currentDeepScan === null, 'currentDeepScan reset to null');
assert(snap.metrics.totalDistanceMeters === 0, 'Distance reset to 0 m');

console.log('\n====================================================');
console.log('🎉 ALL PHASE 2C VERIFICATION TESTS PASSED SUCCESSFULLY!');
console.log('====================================================\n');
