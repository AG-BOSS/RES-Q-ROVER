// AI Deep Scan & Survivor Confirmation Engine for RES-Q ROVER (Phase 2C)
// Performs deterministic second-pass sensor re-evaluation with extended dwell analysis.

import {
  Zone,
  DisasterMode,
  SensorTelemetry,
  SurvivorAssessment,
  DeepScanResult,
  SensorChannelChange,
  SensorChangeDirection,
} from '../types/simulation';
import { calculateSurvivorAssessment, calculateCO2Contribution } from './sensorFusion';

/**
 * Trigger rule for Deep Scan:
 * - Initial survivor probability >= 70 OR initial evidence strength >= 65
 * - Zone must be accessible (blocked zones are never deep scanned)
 * - Deep scan has not yet been executed on this zone (passes === 0)
 */
export function shouldTriggerDeepScan(
  initialAssessment: SurvivorAssessment | null | undefined,
  isAccessible: boolean,
  passes: number = 0
): boolean {
  if (!initialAssessment || !isAccessible || passes > 0) {
    return false;
  }

  return (
    initialAssessment.survivorProbability >= 70 ||
    initialAssessment.evidenceStrength >= 65
  );
}

/**
 * Helper to compute directional change between initial and second-pass readings
 */
function compareSensorMetric(initial: number, updated: number): SensorChannelChange {
  let change: SensorChangeDirection = 'SIMILAR';
  if (updated - initial >= 4) {
    change = 'INCREASED';
  } else if (initial - updated >= 4) {
    change = 'DECREASED';
  }
  return {
    initial: Math.round(initial),
    updated: Math.round(updated),
    change,
  };
}

/**
 * Executes deterministic second-pass sensor re-sampling for a high-evidence sector.
 * Re-evaluates multi-channel evidence based on the simulated physical environment.
 */
export function executeDeepScan(
  zone: Zone,
  initialSensors: SensorTelemetry,
  initialAssessment: SurvivorAssessment,
  mode: DisasterMode
): {
  updatedSensors: SensorTelemetry;
  result: DeepScanResult;
} {
  // Deep clone sensors for second-pass re-evaluation
  const updatedSensors: SensorTelemetry = JSON.parse(JSON.stringify(initialSensors));
  updatedSensors.timestamp = Date.now();

  if (zone.hasSurvivor) {
    // TRUE POSITIVE: Extended dwell time confirms multi-sensor correlation
    // Biometric signatures reinforce each other while filtering environmental noise
    updatedSensors.thermal.anomalyScore = Math.min(96, updatedSensors.thermal.anomalyScore + 8);
    updatedSensors.audio.anomalyScore = Math.min(94, updatedSensors.audio.anomalyScore + 10);
    updatedSensors.spatialLidar.spatialAnomalyScore = Math.min(92, updatedSensors.spatialLidar.spatialAnomalyScore + 8);
    updatedSensors.spatialLidar.microMotionDetected = true;

    // Elevated respiration increases CO2 delta
    const currentCO2 = Math.min(850, updatedSensors.co2.currentPpm + 40);
    const co2Calc = calculateCO2Contribution(currentCO2, updatedSensors.co2.baselinePpm);
    updatedSensors.co2.currentPpm = currentCO2;
    updatedSensors.co2.deltaPpm = co2Calc.deltaPpm;
    updatedSensors.co2.confidenceContribution = co2Calc.contributionScore;
    updatedSensors.co2.elevated = co2Calc.elevated;

    // Camera channel: rooftop flood survivor visual clarifies; rubble remains obstructed
    if (mode === 'FLOOD' && zone.survivorDetails?.onSubmergedRooftop) {
      updatedSensors.optical.confidence = Math.min(92, updatedSensors.optical.confidence + 10);
      updatedSensors.optical.humanVisible = true;
    }
  } else if (zone.isDecoyAnomaly) {
    // FALSE ALARM / DECOY (e.g. heated generator pipe at B2):
    // Second-pass dwell reveals lack of biological breathing and absence of human vocal harmonics
    updatedSensors.audio.anomalyScore = Math.max(8, updatedSensors.audio.anomalyScore - 30);
    updatedSensors.audio.soundType = 'AMBIENT_NOISE';
    updatedSensors.spatialLidar.spatialAnomalyScore = Math.max(8, updatedSensors.spatialLidar.spatialAnomalyScore - 25);
    updatedSensors.spatialLidar.microMotionDetected = false;

    // CO2 returns to ambient baseline
    const currentCO2 = updatedSensors.co2.baselinePpm + 8;
    const co2Calc = calculateCO2Contribution(currentCO2, updatedSensors.co2.baselinePpm);
    updatedSensors.co2.currentPpm = currentCO2;
    updatedSensors.co2.deltaPpm = co2Calc.deltaPpm;
    updatedSensors.co2.confidenceContribution = co2Calc.contributionScore;
    updatedSensors.co2.elevated = false;

    // Non-biological thermal stays elevated but slightly dissipates
    updatedSensors.thermal.anomalyScore = Math.max(30, updatedSensors.thermal.anomalyScore - 12);
  } else {
    // Transient environmental fluctuation (e.g. echo or surface reflection):
    // Noise dissipates upon prolonged sensor integration
    updatedSensors.thermal.anomalyScore = Math.max(4, updatedSensors.thermal.anomalyScore - 12);
    updatedSensors.audio.anomalyScore = Math.max(4, updatedSensors.audio.anomalyScore - 15);
    updatedSensors.spatialLidar.spatialAnomalyScore = Math.max(4, updatedSensors.spatialLidar.spatialAnomalyScore - 12);
  }

  // Recalculate survivor probability using existing Phase 2A sensor-fusion calculation
  const newAssessment = calculateSurvivorAssessment(updatedSensors, mode, zone.id);
  const deepScanProbability = newAssessment.survivorProbability;
  const deepScanEvidenceStrength = newAssessment.evidenceStrength;
  const probabilityChange = deepScanProbability - initialAssessment.survivorProbability;

  // Classification: >= 75% triggers HIGH-CONFIDENCE SURVIVOR CANDIDATE
  const status =
    deepScanProbability >= 75
      ? 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
      : 'UNRESOLVED ZONE';

  // Compare each channel
  const sensorChanges = {
    thermal: compareSensorMetric(initialSensors.thermal.anomalyScore, updatedSensors.thermal.anomalyScore),
    audio: compareSensorMetric(initialSensors.audio.anomalyScore, updatedSensors.audio.anomalyScore),
    co2: compareSensorMetric(initialSensors.co2.confidenceContribution, updatedSensors.co2.confidenceContribution),
    spatial: compareSensorMetric(initialSensors.spatialLidar.spatialAnomalyScore, updatedSensors.spatialLidar.spatialAnomalyScore),
    camera: compareSensorMetric(initialSensors.optical.confidence, updatedSensors.optical.confidence),
  };

  const result: DeepScanResult = {
    zoneId: zone.id,
    initialProbability: initialAssessment.survivorProbability,
    deepScanProbability,
    initialEvidenceStrength: initialAssessment.evidenceStrength,
    deepScanEvidenceStrength,
    probabilityChange,
    confidence: newAssessment.confidence,
    status,
    sensorChanges,
    timestamp: Date.now(),
  };

  return {
    updatedSensors,
    result,
  };
}
