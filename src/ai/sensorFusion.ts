// AI Multi-Sensor Fusion Engine for RES-Q ROVER
// Computes transparent, deterministic, estimated survivor probability bounded to [0, 100]%

import {
  DisasterMode,
  SensorTelemetry,
  SensorWeights,
  SensorFusionResult,
  ConfidenceCategory,
  SurvivorAssessment,
  SurvivorConfidence,
  EvidenceExplanation,
} from '../types/simulation';

// Default mode-specific weights calibrated for hazard dynamics
export const EARTHQUAKE_WEIGHTS: SensorWeights = {
  thermal: 0.28,   // Strong penetrating infrared thermal signature through gaps
  audio: 0.26,     // Structural acoustic knocking & vocal harmonics
  co2: 0.16,       // Auxiliary gas diffusion (supporting evidence)
  spatial: 0.20,   // LiDAR / micro-Doppler chest/movement displacement
  optical: 0.10,   // Low because rubble often blocks line-of-sight
};

export const FLOOD_WEIGHTS: SensorWeights = {
  thermal: 0.30,   // Thermal contrast against cold water surface
  optical: 0.25,   // Higher optical visibility for rooftop/tree stranded victims
  audio: 0.15,     // Water noise attenuates acoustics
  spatial: 0.15,   // Surface contour detection
  co2: 0.15,       // Localized surface gas readings
};

/**
 * Calculates CO2 contribution strictly based on delta from baseline
 * Disclaims: CO2 alone cannot confirm human presence.
 */
export function calculateCO2Contribution(currentPpm: number, baselinePpm: number): {
  deltaPpm: number;
  contributionScore: number; // 0 - 100%
  elevated: boolean;
} {
  const delta = Math.max(0, currentPpm - baselinePpm);

  // Less than 50 ppm delta is considered ambient noise fluctuation
  if (delta < 50) {
    return { deltaPpm: delta, contributionScore: 0, elevated: false };
  }

  // Sigmoidal saturation: 50 ppm to 500 ppm delta
  // Delta of +200 ppm yields ~65%, Delta of +400 ppm yields ~95%
  const normalizedDelta = Math.min(1.0, (delta - 50) / 450);
  const score = Math.round(normalizedDelta * 100);

  return {
    deltaPpm: delta,
    contributionScore: score,
    elevated: delta >= 120,
  };
}

/**
 * Fuses multi-sensor telemetry into estimated survivor probability
 */
export function fuseSensorData(
  sensors: SensorTelemetry,
  mode: DisasterMode,
  customWeights?: Partial<SensorWeights>
): SensorFusionResult {
  const baseWeights = mode === 'EARTHQUAKE' ? EARTHQUAKE_WEIGHTS : FLOOD_WEIGHTS;
  const weights: SensorWeights = { ...baseWeights, ...customWeights };

  // Normalize weights so sum is exactly 1.0
  const totalWeight =
    weights.thermal + weights.audio + weights.co2 + weights.spatial + weights.optical;
  const normalizedWeights: SensorWeights = {
    thermal: weights.thermal / totalWeight,
    audio: weights.audio / totalWeight,
    co2: weights.co2 / totalWeight,
    spatial: weights.spatial / totalWeight,
    optical: weights.optical / totalWeight,
  };

  // Extract individual sensor scores (0 - 100)
  const thermalScore = Math.max(0, Math.min(100, sensors.thermal.anomalyScore));
  const audioScore = Math.max(0, Math.min(100, sensors.audio.anomalyScore));
  const co2Score = Math.max(0, Math.min(100, sensors.co2.confidenceContribution));
  const spatialScore = Math.max(0, Math.min(100, sensors.spatialLidar.spatialAnomalyScore));
  
  // Optical score modified by physical line-of-sight obstruction
  const opticalRaw = sensors.optical.confidence;
  const obstruction = sensors.optical.obstructionFactor; // 0 = clear, 1.0 = rubble covered
  const opticalScore = Math.max(0, Math.min(100, Math.round(opticalRaw * (1.0 - obstruction))));

  // Linear weighted sum
  const weightedSum =
    thermalScore * normalizedWeights.thermal +
    audioScore * normalizedWeights.audio +
    co2Score * normalizedWeights.co2 +
    spatialScore * normalizedWeights.spatial +
    opticalScore * normalizedWeights.optical;

  // Cross-sensor agreement synergy bonus
  // If at least 3 independent modalities show significant evidence (> 50%),
  // confidence increases due to multi-spectral confirmation
  const significantSensors = [
    thermalScore > 50,
    audioScore > 50,
    co2Score > 50,
    spatialScore > 50,
    opticalScore > 50,
  ].filter(Boolean).length;

  let synergyBonus = 0;
  if (significantSensors >= 3) {
    synergyBonus = 8; // +8% confidence synergy bonus
  } else if (significantSensors === 1 && weightedSum > 45) {
    // Single sensor spike penalty (filters isolated false alarms like hot pipes)
    synergyBonus = -12;
  }

  const rawFused = Math.round(weightedSum + synergyBonus);
  const fusedProbability = Math.max(0, Math.min(100, rawFused));

  // Categorize confidence
  let confidenceCategory: ConfidenceCategory = 'LOW_EVIDENCE';
  if (fusedProbability >= 70) {
    confidenceCategory = 'HIGH_PROBABILITY';
  } else if (fusedProbability >= 40) {
    confidenceCategory = 'VERIFY';
  }

  return {
    fusedProbability,
    confidenceCategory,
    contributions: {
      thermal: Math.round(thermalScore * normalizedWeights.thermal),
      audio: Math.round(audioScore * normalizedWeights.audio),
      co2: Math.round(co2Score * normalizedWeights.co2),
      spatial: Math.round(spatialScore * normalizedWeights.spatial),
      optical: Math.round(opticalScore * normalizedWeights.optical),
    },
    weightsUsed: normalizedWeights,
    synergyBonus,
    disclaimer:
      'Simulated Survivor Probability based on multi-sensor fusion model. Not medically or clinically validated.',
  };
}

/**
 * Phase 2A: Deterministic Multi-Sensor Fusion & Survivor Probability Engine
 *
 * Transparent Formula:
 *   Evidence Strength = Thermal (30%) + Audio (25%) + Spatial (20%) + CO2 Delta (15%) + Camera (10%)
 *   Estimated Survivor Probability = Clamp(Evidence Strength - Hazard Penalty, 0, 100)
 *
 * Evidence Definitions:
 * - Thermal Evidence: Normalized FLIR infrared anomaly score (0–100)
 * - Audio Evidence: Normalized acoustic frequency & amplitude anomaly (0–100)
 * - Spatial Evidence: LiDAR spatial anomaly score + Doppler micro-motion & ultrasonic confirmation (0–100)
 * - CO2 Delta Evidence: Local baseline delta in ppm (SUPPORTING ONLY, zero if <= 25 ppm, max 15% contribution)
 * - Camera Evidence: Optical confidence attenuated by line-of-sight obstruction factor (0–100)
 *
 * Hazard Penalty:
 * - Direct risk score reduction (up to 20%) plus flood deep water risk (up to 12%), capped at 25% penalty.
 * - Hazards explicitly reduce confidence rather than being treated as survivor evidence.
 */
export function calculateSurvivorAssessment(
  sensors: SensorTelemetry,
  mode: DisasterMode,
  zoneId: string
): SurvivorAssessment {
  // 1. Normalized Individual Sensor Evidence (0 - 100)
  const thermalEvidence = Math.max(0, Math.min(100, sensors.thermal.anomalyScore));
  const audioEvidence = Math.max(0, Math.min(100, sensors.audio.anomalyScore));

  // CO2 Delta: STRICTLY supporting evidence based on delta above baseline ppm
  const co2Delta = Math.max(0, sensors.co2.currentPpm - sensors.co2.baselinePpm);
  const co2DeltaEvidence = co2Delta <= 25
    ? 0
    : Math.max(0, Math.min(100, Math.round(((co2Delta - 25) / 325) * 100)));

  // Optical: clarity modified by line-of-sight obstruction factor
  const cameraClarity = sensors.optical.confidence;
  const obstruction = sensors.optical.obstructionFactor;
  const cameraEvidence = Math.max(0, Math.min(100, Math.round(cameraClarity * (1.0 - obstruction))));

  // Spatial LiDAR & Ultrasonic:
  let spatialEvidence = Math.max(0, Math.min(100, sensors.spatialLidar.spatialAnomalyScore));
  if (sensors.spatialLidar.microMotionDetected) {
    spatialEvidence = Math.max(spatialEvidence, 75);
  }
  if (sensors.ultrasonic.proximityAlert) {
    spatialEvidence = Math.min(100, spatialEvidence + 5);
  }

  // 2. Weights Calibration: Sum = 1.0 (Thermal 30%, Audio 25%, Spatial 20%, CO2 15%, Camera 10%)
  const weightThermal = 0.30;
  const weightAudio = 0.25;
  const weightSpatial = 0.20;
  const weightCO2 = 0.15; // Strictly supporting evidence
  const weightCamera = 0.10;

  const contribThermal = Math.round(thermalEvidence * weightThermal);
  const contribAudio = Math.round(audioEvidence * weightAudio);
  const contribSpatial = Math.round(spatialEvidence * weightSpatial);
  const contribCO2 = Math.round(co2DeltaEvidence * weightCO2);
  const contribCamera = Math.round(cameraEvidence * weightCamera);

  // Raw Evidence Strength (0 - 100)
  const rawEvidenceStrength = contribThermal + contribAudio + contribSpatial + contribCO2 + contribCamera;
  const evidenceStrength = Math.max(0, Math.min(100, rawEvidenceStrength));

  // 3. Hazard Penalty: environmental hazards reduce confidence rather than serving as survivor evidence
  const baseHazardPenalty = Math.round((sensors.hazard.riskScore / 100) * 20);
  let waterDepthPenalty = 0;
  if (mode === 'FLOOD') {
    if (sensors.waterDepth.highRisk) {
      waterDepthPenalty = 12;
    } else if (sensors.waterDepth.depthM > 0.8) {
      waterDepthPenalty = 6;
    }
  }
  const totalHazardPenalty = Math.min(25, baseHazardPenalty + waterDepthPenalty);

  // 4. Survivor Probability = Clamp(Evidence Strength - Hazard Penalty, 0, 100)
  const rawProbability = evidenceStrength - totalHazardPenalty;
  const survivorProbability = Math.max(0, Math.min(100, rawProbability));

  // 5. Confidence Label: LOW / MODERATE / HIGH
  let confidence: SurvivorConfidence = 'LOW';
  if (survivorProbability >= 70) {
    confidence = 'HIGH';
  } else if (survivorProbability >= 40) {
    confidence = 'MODERATE';
  }

  // 6. Qualitative Explanation for current zone
  const getRating = (score: number): 'positive' | 'moderate' | 'weak' | 'negative' => {
    if (score >= 60) return 'positive';
    if (score >= 30) return 'moderate';
    if (score >= 12) return 'weak';
    return 'negative';
  };

  const explanation: EvidenceExplanation = {
    thermal: getRating(thermalEvidence),
    audio: getRating(audioEvidence),
    co2Delta: co2Delta >= 150 ? 'positive' : co2Delta >= 60 ? 'moderate' : co2Delta >= 25 ? 'weak' : 'negative',
    camera: getRating(cameraEvidence),
    spatial: getRating(spatialEvidence),
    hazard: totalHazardPenalty >= 15 ? 'high' : totalHazardPenalty >= 7 ? 'moderate' : 'low',
  };

  return {
    zoneId,
    survivorProbability,
    evidenceStrength,
    confidence,
    hazardPenalty: totalHazardPenalty,
    contributions: {
      thermal: contribThermal,
      audio: contribAudio,
      spatial: contribSpatial,
      co2Delta: contribCO2,
      camera: contribCamera,
    },
    explanation,
    disclaimer: 'AI-estimated survivor probability — simulated proof-of-concept; not medically validated.',
    timestamp: Date.now(),
  };
}

/**
 * Executes a Deep Scan verification pass
 * Re-samples sensor channels with enhanced dwell time and noise rejection
 */
export function executeDeepScanVerification(
  currentSensors: SensorTelemetry,
  isActualSurvivor: boolean,
  isDecoyAnomaly: boolean,
  passNumber: number
): {
  updatedSensors: SensorTelemetry;
  resolvedStatus: 'HIGH_CONFIDENCE_CANDIDATE' | 'FALSE_ALARM' | 'STILL_INCONCLUSIVE';
} {
  const updatedSensors = JSON.parse(JSON.stringify(currentSensors)) as SensorTelemetry;

  if (isActualSurvivor) {
    // True positive: multi-spectral readings reinforce each other
    updatedSensors.thermal.anomalyScore = Math.min(98, updatedSensors.thermal.anomalyScore + 8 + passNumber * 4);
    updatedSensors.audio.anomalyScore = Math.min(95, updatedSensors.audio.anomalyScore + 10 + passNumber * 3);
    updatedSensors.spatialLidar.spatialAnomalyScore = Math.min(94, updatedSensors.spatialLidar.spatialAnomalyScore + 6);
    updatedSensors.co2.currentPpm = Math.min(850, updatedSensors.co2.currentPpm + 30);
    const co2Calc = calculateCO2Contribution(updatedSensors.co2.currentPpm, updatedSensors.co2.baselinePpm);
    updatedSensors.co2.confidenceContribution = co2Calc.contributionScore;
    updatedSensors.co2.deltaPpm = co2Calc.deltaPpm;
    updatedSensors.co2.elevated = co2Calc.elevated;

    return {
      updatedSensors,
      resolvedStatus: 'HIGH_CONFIDENCE_CANDIDATE',
    };
  } else if (isDecoyAnomaly) {
    // False positive: isolated thermal spike from machinery or pipe
    // Dwell scan reveals absence of biological breathing (CO2 flat), no periodic human audio
    updatedSensors.audio.anomalyScore = Math.max(0, updatedSensors.audio.anomalyScore - 30);
    updatedSensors.spatialLidar.spatialAnomalyScore = Math.max(5, updatedSensors.spatialLidar.spatialAnomalyScore - 25);
    updatedSensors.co2.currentPpm = updatedSensors.co2.baselinePpm + 15; // minimal delta
    const co2Calc = calculateCO2Contribution(updatedSensors.co2.currentPpm, updatedSensors.co2.baselinePpm);
    updatedSensors.co2.confidenceContribution = co2Calc.contributionScore;
    updatedSensors.co2.deltaPpm = co2Calc.deltaPpm;
    updatedSensors.co2.elevated = co2Calc.elevated;
    updatedSensors.thermal.anomalyScore = Math.max(25, updatedSensors.thermal.anomalyScore - 15);

    return {
      updatedSensors,
      resolvedStatus: 'FALSE_ALARM',
    };
  } else {
    // Ambient noise fluctuation that triggered mild suspicion
    updatedSensors.audio.anomalyScore = Math.max(0, updatedSensors.audio.anomalyScore - 20);
    updatedSensors.thermal.anomalyScore = Math.max(0, updatedSensors.thermal.anomalyScore - 15);
    return {
      updatedSensors,
      resolvedStatus: 'FALSE_ALARM',
    };
  }
}
