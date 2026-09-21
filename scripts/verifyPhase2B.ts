// Verification script for Phase 2B: Adaptive Search / Priority-Based Navigation

import { createEarthquakeGrid, createFloodGrid } from '../src/simulation/disasterEnvironment';
import { evaluateZonePriority, selectNextBestSearchZone } from '../src/ai/adaptiveSearch';
import { calculateSurvivorAssessment } from '../src/ai/sensorFusion';
import { RoverSimulationEngine } from '../src/simulation/roverEngine';

console.log('====================================================');
console.log('PHASE 2B VERIFICATION SUITE');
console.log('====================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    if (detail) console.log(`       ${detail}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${testName}`);
    if (detail) console.error(`       ERROR: ${detail}`);
    failCount++;
  }
}

// ----------------------------------------------------
// TEST 1: Candidate Prioritization from Position B2 (row 1, col 1)
// ----------------------------------------------------
console.log('--- TEST 1: Candidate Prioritization from Position B2 ---');
const eqGrid = createEarthquakeGrid();
// Simulate rover having visited A1 and B2
eqGrid[0][0].searchStatus = 'SEARCHED_CLEAR';
eqGrid[1][1].searchStatus = 'SEARCHED_CLEAR';

// Candidates around B2: C2 (r=1, c=2), B3 (r=2, c=1), C3 (r=2, c=2), D3 (r=2, c=3)
const evalC2 = evaluateZonePriority(eqGrid[1][2], 1, 1, 'EARTHQUAKE');
const evalB3 = evaluateZonePriority(eqGrid[2][1], 1, 1, 'EARTHQUAKE');
const evalC3 = evaluateZonePriority(eqGrid[2][2], 1, 1, 'EARTHQUAKE');
const evalD3 = evaluateZonePriority(eqGrid[2][3], 1, 1, 'EARTHQUAKE');

console.log(`C2 (Clear): Priority=${evalC2.priorityScore}, ExpectedEvidence=${evalC2.expectedSurvivorEvidence}`);
console.log(`B3 (Clear): Priority=${evalB3.priorityScore}, ExpectedEvidence=${evalB3.expectedSurvivorEvidence}`);
console.log(`C3 (Survivor Under Rubble): Priority=${evalC3.priorityScore}, ExpectedEvidence=${evalC3.expectedSurvivorEvidence}`);
console.log(`D3 (Rubble): Priority=${evalD3.priorityScore}, ExpectedEvidence=${evalD3.expectedSurvivorEvidence}`);

assert(
  evalC3.priorityScore > evalC2.priorityScore + 30,
  'C3 has substantially higher priority than empty candidate C2',
  `C3 score=${evalC3.priorityScore} vs C2 score=${evalC2.priorityScore}`
);

assert(
  evalC3.expectedSurvivorEvidence === 'HIGH',
  'C3 is classified as HIGH expected survivor evidence',
  `Expected evidence = ${evalC3.expectedSurvivorEvidence} (~${evalC3.expectedProbabilityScore}%)`
);

// Select next best search zone from B2
const bestFromB2 = selectNextBestSearchZone(eqGrid, 1, 1, 'EARTHQUAKE');
assert(
  bestFromB2 !== null && bestFromB2.targetZone.id === 'C3',
  'selectNextBestSearchZone picks C3 over adjacent empty candidates from B2',
  `Selected: ${bestFromB2?.targetZone.id} with priority ${bestFromB2?.priorityScore}`
);

// ----------------------------------------------------
// TEST 2: Blocked Zones Exclusion
// ----------------------------------------------------
console.log('\n--- TEST 2: Blocked Zones Exclusion ---');
// In Earthquake mode, E2 (r=1, c=4) and B4 (r=3, c=1) are COLLAPSED_SLAB (isAccessible: false)
const evalE2 = evaluateZonePriority(eqGrid[1][4], 1, 3, 'EARTHQUAKE');
const evalB4 = evaluateZonePriority(eqGrid[3][1], 2, 1, 'EARTHQUAKE');

assert(
  evalE2.priorityScore === 0 && !eqGrid[1][4].isAccessible,
  'Blocked zone E2 receives 0 priority and is marked impassable'
);
assert(
  evalB4.priorityScore === 0 && !eqGrid[3][1].isAccessible,
  'Blocked zone B4 receives 0 priority and is marked impassable'
);

// Scan through grid candidate selection and verify blocked cells are never selected
let blockedEverSelected = false;
for (let r = 0; r < 6; r++) {
  for (let c = 0; c < 6; c++) {
    const candidate = selectNextBestSearchZone(eqGrid, r, c, 'EARTHQUAKE');
    if (candidate && !candidate.targetZone.isAccessible) {
      blockedEverSelected = true;
    }
  }
}
assert(!blockedEverSelected, 'selectNextBestSearchZone NEVER selects a blocked zone from any location');

// ----------------------------------------------------
// TEST 3: Visited Zones Exclusion (No Revisit Loops)
// ----------------------------------------------------
console.log('\n--- TEST 3: Visited Zones Exclusion ---');
// Mark C3 as searched
eqGrid[2][2].searchStatus = 'SEARCHED_CLEAR';
const nextAfterC3 = selectNextBestSearchZone(eqGrid, 2, 2, 'EARTHQUAKE');

assert(
  nextAfterC3 !== null && nextAfterC3.targetZone.id !== 'C3' && nextAfterC3.targetZone.id !== 'A1' && nextAfterC3.targetZone.id !== 'B2',
  'selectNextBestSearchZone excludes already-visited zones (C3, A1, B2)',
  `Next selected: ${nextAfterC3?.targetZone.id}`
);

// ----------------------------------------------------
// TEST 4: Flood Mode Adaptive Prioritization & Deep Water Avoidance
// ----------------------------------------------------
console.log('\n--- TEST 4: Flood Mode Behavior ---');
const floodGrid = createFloodGrid();
// Survivor 1 in flood is at B5 (r=4, c=1) on submerged rooftop
const bestInFlood = selectNextBestSearchZone(floodGrid, 3, 1, 'FLOOD');
console.log(`From (3,1), best selected in Flood: ${bestInFlood?.targetZone.id} (Priority=${bestInFlood?.priorityScore})`);

assert(
  bestInFlood !== null && bestInFlood.targetZone.id === 'B5',
  'Flood survivor candidate B5 is prioritized from nearby search sector',
  `Target: ${bestInFlood?.targetZone.id}, Priority: ${bestInFlood?.priorityScore}`
);

// Deep water zones (e.g. A3, B3, C4, D4, E5) are inaccessible
assert(
  floodGrid[2][0].terrainType === 'WATER_DEEP' && !floodGrid[2][0].isAccessible,
  'Deep water channel is marked inaccessible'
);

// ----------------------------------------------------
// TEST 5: In-Situ Assessment Deferred until Arrival
// ----------------------------------------------------
console.log('\n--- TEST 5: In-Situ Assessment Deferred until Arrival ---');
const freshGrid = createEarthquakeGrid();
assert(
  freshGrid[2][2].survivorAssessment === undefined,
  'Unvisited zone C3 does NOT have a survivorAssessment attached prior to visit'
);

// Rover arrives at C3 and evaluates in-situ:
const c3Sensors = freshGrid[2][2].sensorData!;
const actualC3Assessment = calculateSurvivorAssessment(c3Sensors, 'EARTHQUAKE', 'C3');

assert(
  actualC3Assessment.survivorProbability >= 70 && actualC3Assessment.confidence === 'HIGH',
  'Phase 2A sensor fusion calculates >=70% and HIGH confidence for C3 upon arrival',
  `Actual prob: ${actualC3Assessment.survivorProbability}%, Confidence: ${actualC3Assessment.confidence}`
);

// ----------------------------------------------------
// TEST 6: Engine Lifecycle (Start, Movement, Pause, Reset)
// ----------------------------------------------------
console.log('\n--- TEST 6: Engine Simulation Lifecycle ---');
const engine = new RoverSimulationEngine();
const initialSnapshot = engine.getSnapshot();

assert(initialSnapshot.currentZone?.id === 'A1', 'Initial zone is A1');
assert(initialSnapshot.currentDecision !== null, 'Initial search decision is pre-evaluated for UI');
assert(initialSnapshot.metrics.totalDistanceMeters === 0, 'Initial distance is 0 m');

// Start mission
engine.start();
const runningSnapshot = engine.getSnapshot();
assert(runningSnapshot.state === 'SEARCHING' && !runningSnapshot.isPaused, 'Engine starts in SEARCHING state');
assert(runningSnapshot.targetZone !== null, 'Target zone acquired upon start');

// Simulate 20 ticks (1 second of movement)
for (let i = 0; i < 20; i++) {
  engine.tick();
}
const movedSnapshot = engine.getSnapshot();
assert(movedSnapshot.metrics.totalDistanceMeters > 0, 'Distance increases continuously while moving', `Distance = ${movedSnapshot.metrics.totalDistanceMeters}m`);

// Pause mission
engine.pause();
const pausedSnapshot = engine.getSnapshot();
assert(pausedSnapshot.isPaused && (pausedSnapshot.state === 'PAUSED' || pausedSnapshot.state === 'IDLE'), 'Engine pauses correctly');
const pausedDistance = pausedSnapshot.metrics.totalDistanceMeters;
const pausedTarget = pausedSnapshot.targetZone?.id;

// Tick while paused should not advance
engine.tick();
assert(
  engine.getSnapshot().metrics.totalDistanceMeters === pausedDistance,
  'Distance remains frozen while paused'
);
assert(
  engine.getSnapshot().targetZone?.id === pausedTarget,
  'Target zone remains stable while paused'
);

// Reset mission
engine.resetSimulation();
const resetSnapshot = engine.getSnapshot();
assert(resetSnapshot.metrics.totalDistanceMeters === 0, 'Distance resets to 0 m on Reset');
assert(resetSnapshot.currentZone?.id === 'A1', 'Rover returns to A1 on Reset');
assert(resetSnapshot.isPaused, 'Simulation is paused on Reset');

// ----------------------------------------------------
// FINAL SUMMARY
// ----------------------------------------------------
console.log('\n====================================================');
console.log(`RESULTS: ${passCount} PASSED, ${failCount} FAILED`);
console.log('====================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
