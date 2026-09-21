// End-to-end mission simulation verification for Phase 2B

import { RoverSimulationEngine } from '../src/simulation/roverEngine';

console.log('--- Starting Full Mission Simulation Test ---');
const engine = new RoverSimulationEngine();
engine.start();

const visitedTargets: string[] = [];
let maxTicks = 2000;
let ticks = 0;

// Subscribe to observe state changes
engine.subscribe((snapshot) => {
  if (snapshot.currentZone && !visitedTargets.includes(snapshot.currentZone.id)) {
    visitedTargets.push(snapshot.currentZone.id);
  }
});

while (ticks < maxTicks && engine.getSnapshot().state === 'SEARCHING') {
  engine.tick();
  ticks++;
}

const finalSnapshot = engine.getSnapshot();
console.log(`Mission finished after ${ticks} ticks (${finalSnapshot.missionElapsedSeconds.toFixed(1)}s elapsed).`);
console.log(`Final State: ${finalSnapshot.state}`);
console.log(`Total distance traversed: ${finalSnapshot.metrics.totalDistanceMeters} meters`);
console.log(`Coverage: ${finalSnapshot.metrics.coveragePercentage}% (${finalSnapshot.metrics.zonesSearched}/36 sectors)`);
console.log(`Visited sectors sequence: ${visitedTargets.join(' -> ')}`);

// Verify C3 was prioritized early in the search
const c3Index = visitedTargets.indexOf('C3');
console.log(`Index of C3 in visited targets: ${c3Index}`);

if (c3Index >= 0 && c3Index <= 5) {
  console.log('[SUCCESS] C3 was prioritized and visited early in the mission sequence!');
} else {
  console.error('[FAIL] C3 was not visited early.');
  process.exit(1);
}

// Verify blocked sectors E2 and B4 were NEVER visited
if (visitedTargets.includes('E2') || visitedTargets.includes('B4')) {
  console.error('[FAIL] Blocked sectors were visited!');
  process.exit(1);
} else {
  console.log('[SUCCESS] Blocked sectors E2 and B4 were never visited.');
}

// Verify in-situ survivor assessment exists on visited C3
const c3Zone = finalSnapshot.grid[2][2];
if (c3Zone.survivorAssessment && c3Zone.survivorAssessment.survivorProbability >= 70) {
  console.log(`[SUCCESS] Visited C3 has actual survivor probability ${c3Zone.survivorAssessment.survivorProbability}% with ${c3Zone.survivorAssessment.confidence} confidence.`);
} else {
  console.error('[FAIL] C3 missing valid survivor assessment.');
  process.exit(1);
}

console.log('\n--- Full Mission Simulation Passed Successfully ---');
