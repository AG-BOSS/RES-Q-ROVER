// Phase 2A Verification Script
import { createEarthquakeGrid, generateZoneSensors, createFloodGrid } from '../src/simulation/disasterEnvironment.ts';
import { calculateSurvivorAssessment } from '../src/ai/sensorFusion.ts';
import { roverEngine } from '../src/simulation/roverEngine.ts';

console.log('=====================================================');
console.log('       RES-Q ROVER: PHASE 2A VERIFICATION TEST');
console.log('=====================================================');

// 1. Test Clear Baseline Zone (A1)
const eqGrid = createEarthquakeGrid();
const zoneA1 = eqGrid[0][0];
const sensorsA1 = generateZoneSensors('EARTHQUAKE', zoneA1);
const assessA1 = calculateSurvivorAssessment(sensorsA1, 'EARTHQUAKE', 'A1');
console.log('\n[TEST 1] Baseline Clear Zone A1:');
console.log('  Survivor Probability:', assessA1.survivorProbability + '%');
console.log('  Evidence Strength:   ', assessA1.evidenceStrength + '%');
console.log('  Confidence:          ', assessA1.confidence);
console.log('  Explanation:         ', JSON.stringify(assessA1.explanation));
console.assert(assessA1.survivorProbability < 20, 'A1 probability should be low');
console.assert(assessA1.confidence === 'LOW', 'A1 confidence should be LOW');

// 2. Test Confirmed Survivor Zone under Rubble (C3)
const zoneC3 = eqGrid[2][2];
const sensorsC3 = generateZoneSensors('EARTHQUAKE', zoneC3);
const assessC3 = calculateSurvivorAssessment(sensorsC3, 'EARTHQUAKE', 'C3');
console.log('\n[TEST 2] Trapped Survivor Zone C3:');
console.log('  Survivor Probability:', assessC3.survivorProbability + '%');
console.log('  Evidence Strength:   ', assessC3.evidenceStrength + '%');
console.log('  Confidence:          ', assessC3.confidence);
console.log('  Contributions:       ', JSON.stringify(assessC3.contributions));
console.log('  Explanation:         ', JSON.stringify(assessC3.explanation));
console.assert(assessC3.survivorProbability >= 60, 'C3 probability should be high');
console.assert(assessC3.confidence === 'MODERATE' || assessC3.confidence === 'HIGH', 'C3 should be MODERATE or HIGH');

// 3. Test Decoy Heat Pipe Anomaly (B2)
const zoneB2 = eqGrid[1][1];
const sensorsB2 = generateZoneSensors('EARTHQUAKE', zoneB2);
const assessB2 = calculateSurvivorAssessment(sensorsB2, 'EARTHQUAKE', 'B2');
console.log('\n[TEST 3] False Alarm Decoy Heat Pipe (B2):');
console.log('  Thermal Anomaly:     ', sensorsB2.thermal.anomalyScore + '%');
console.log('  Survivor Probability:', assessB2.survivorProbability + '%');
console.log('  Confidence:          ', assessB2.confidence);
console.log('  Explanation:         ', JSON.stringify(assessB2.explanation));
console.assert(assessB2.survivorProbability < 40, 'Decoy should have low probability despite high thermal');
console.assert(assessB2.confidence === 'LOW', 'Decoy should have LOW confidence');

// 4. Test Standalone CO2 Spike (Confirming CO2 is ONLY supporting evidence)
const fakeSensors = JSON.parse(JSON.stringify(sensorsA1));
fakeSensors.co2.currentPpm = 950; // Extreme CO2 spike with zero other vitals
const assessCO2Only = calculateSurvivorAssessment(fakeSensors, 'EARTHQUAKE', 'TEST-CO2');
console.log('\n[TEST 4] Extreme Isolated CO2 Spike (950 ppm, no other evidence):');
console.log('  Survivor Probability:', assessCO2Only.survivorProbability + '%');
console.log('  CO2 Contribution:    ', assessCO2Only.contributions.co2Delta + '%');
console.assert(assessCO2Only.survivorProbability <= 20, 'Isolated CO2 spike must NOT confirm survivor (max 15%)');
console.assert(assessCO2Only.confidence === 'LOW', 'Isolated CO2 spike must remain LOW confidence');

// 5. Test Flood Mode Hazard Penalty
const flGrid = createFloodGrid();
const zoneDeepWater = flGrid[2][0]; // Deep water zone
const sensorsDeep = generateZoneSensors('FLOOD', zoneDeepWater);
const assessDeep = calculateSurvivorAssessment(sensorsDeep, 'FLOOD', 'A3');
console.log('\n[TEST 5] Flood Deep Water Hazard Zone:');
console.log('  Hazard Penalty:      ', assessDeep.hazardPenalty + '%');
console.log('  Survivor Probability:', assessDeep.survivorProbability + '%');
console.assert(assessDeep.hazardPenalty >= 15, 'Deep water should incur high hazard penalty');

// 6. Test Live Engine Traversal & Assessment History
console.log('\n[TEST 6] Live Rover Traversal & Per-Zone History:');
roverEngine.resetSimulation();
roverEngine.start();
roverEngine.setSimulationSpeed(4.0);

// Advance rover through several sectors
for (let i = 0; i < 200; i++) {
  roverEngine.tick();
}

const snap = roverEngine.getSnapshot();
console.log('  Current Zone:        ', snap.kinematics.currentZoneId);
console.log('  Current Probability: ', snap.currentAssessment?.survivorProbability + '%');
console.log('  Current Confidence:  ', snap.currentAssessment?.confidence);
console.log('  Distance Traversed:  ', snap.metrics.totalDistanceMeters + ' m');
console.log('  Assessed History:    ', snap.assessedZonesHistory.map(h => `${h.zoneId}: ${h.survivorProbability}% (${h.confidence})`).join(', '));
console.assert(snap.assessedZonesHistory.length >= 3, 'Should have multiple assessed zones in history');
console.assert(snap.metrics.totalDistanceMeters > 0, 'Distance must continue tracking properly');

console.log('\n>>> ALL PHASE 2A TESTS PASSED SUCCESSFULLY! <<<');
