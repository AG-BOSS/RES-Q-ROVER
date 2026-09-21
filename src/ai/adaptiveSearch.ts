// AI Adaptive Search & Priority Heuristic Engine for RES-Q ROVER (Phase 2B)
// Replaces fixed serpentine traversal with an explainable multi-objective priority decision system.

import { Zone, DisasterMode, SearchDecision } from '../types/simulation';
import { calculateSurvivorAssessment } from './sensorFusion';

/**
 * Transparent, deterministic weights for hackathon presentation and explainability.
 * 
 * Formula:
 *   Priority Score = 
 *       Survivor Evidence Contribution  (Weight: 0.45, max ~45 pts)
 *     + Evidence Strength Contribution (Weight: 0.30, max ~30 pts)
 *     + Exploration Bonus              (Fixed +30 pts for unsearched reachable sectors)
 *     - Hazard Risk Penalty            (Weight: 0.15, up to ~15-20 pts)
 *     - Travel Cost Penalty            (1.5 pts per Manhattan grid step, 5m per step)
 * 
 * Clamped strictly between 0 and 100.
 */
export const ADAPTIVE_SEARCH_WEIGHTS = {
  survivorEvidenceWeight: 0.45,
  evidenceStrengthWeight: 0.30,
  explorationBonus: 30,
  hazardPenaltyWeight: 0.15,
  travelCostPerStep: 1.5,
};

/**
 * Evaluates priority score and decision rationale for an unvisited candidate zone.
 * Uses the internal simulated environmental profile of the zone to estimate expected evidence.
 */
export function evaluateZonePriority(
  zone: Zone,
  currentRoverRow: number,
  currentRoverCol: number,
  mode: DisasterMode
): SearchDecision {
  // 1. If blocked/impassable, zero priority and exclude
  if (!zone.isAccessible) {
    return {
      targetZone: zone,
      priorityScore: 0,
      expectedSurvivorEvidence: 'LOW',
      expectedProbabilityScore: 0,
      evidenceStrength: 0,
      hazardRisk: 'HIGH',
      travelCostMeters: 0,
      travelCostCategory: 'HIGH',
      decisionReasons: ['Blocked sector — impassable obstacle.'],
      components: {
        survivorContribution: 0,
        evidenceContribution: 0,
        explorationBonus: 0,
        hazardPenalty: 50,
        travelCostPenalty: 0,
      },
    };
  }

  // 2. Internal simulation evidence calculation
  // The simulation internally estimates evidence from the simulated environmental signature of this zone
  let expectedProb = 4;
  let evidenceStrength = 5;

  if (zone.sensorData) {
    const internalAssessment = calculateSurvivorAssessment(zone.sensorData, mode, zone.id);
    expectedProb = internalAssessment.survivorProbability;
    evidenceStrength = internalAssessment.evidenceStrength;
  } else if (zone.estimatedProbability) {
    expectedProb = zone.estimatedProbability;
    evidenceStrength = Math.min(100, Math.round(zone.estimatedProbability * 1.05));
  }

  // 3. Calculate heuristic components
  // Expected survivor evidence contribution (up to 45 pts)
  const survivorContribution = Math.round(expectedProb * ADAPTIVE_SEARCH_WEIGHTS.survivorEvidenceWeight);

  // Multi-sensor correlation evidence strength contribution (up to 30 pts)
  const evidenceContribution = Math.round(evidenceStrength * ADAPTIVE_SEARCH_WEIGHTS.evidenceStrengthWeight);

  // Exploration bonus (+30 pts for unsearched candidate)
  const isUnvisited = zone.searchStatus === 'UNSEARCHED';
  const explorationBonus = isUnvisited ? ADAPTIVE_SEARCH_WEIGHTS.explorationBonus : 0;

  // Environmental hazard penalty (penalize rubble instability or flood depth)
  let hazardPenalty = Math.round(zone.hazardScore * ADAPTIVE_SEARCH_WEIGHTS.hazardPenaltyWeight);
  if (zone.hazardScore > 75) {
    hazardPenalty = Math.round(hazardPenalty * 1.3); // Compounding penalty for extreme hazard
  }

  // Manhattan travel distance and cost (1 step = 5 meters in continuous grid space)
  const manhattanSteps = Math.abs(zone.row - currentRoverRow) + Math.abs(zone.col - currentRoverCol);
  const travelCostPenalty = Math.round(manhattanSteps * ADAPTIVE_SEARCH_WEIGHTS.travelCostPerStep);
  const travelCostMeters = manhattanSteps * 5;

  // Total raw score and clamping to [0, 100]
  const rawScore = survivorContribution + evidenceContribution + explorationBonus - hazardPenalty - travelCostPenalty;
  const priorityScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  // 4. Categorical classifications for UI explainability
  let expectedSurvivorEvidence: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
  if (expectedProb >= 65) {
    expectedSurvivorEvidence = 'HIGH';
  } else if (expectedProb >= 30) {
    expectedSurvivorEvidence = 'MODERATE';
  }

  let hazardRisk: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
  if (zone.hazardScore >= 70) {
    hazardRisk = 'HIGH';
  } else if (zone.hazardScore >= 35) {
    hazardRisk = 'MODERATE';
  }

  let travelCostCategory: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
  if (manhattanSteps > 4) {
    travelCostCategory = 'HIGH';
  } else if (manhattanSteps > 2) {
    travelCostCategory = 'MODERATE';
  }

  // 5. Plain-English explainable decision reasons with checkmarks
  const decisionReasons: string[] = [];

  if (expectedSurvivorEvidence === 'HIGH') {
    decisionReasons.push(`High expected survivor evidence`);
  } else if (expectedSurvivorEvidence === 'MODERATE') {
    decisionReasons.push(`Moderate expected survivor evidence`);
  } else {
    decisionReasons.push(`Ambient baseline evidence profile`);
  }

  if (evidenceStrength >= 60) {
    decisionReasons.push(`Strong supporting multi-sensor signals`);
  } else if (evidenceStrength >= 30) {
    decisionReasons.push(`Moderate multi-sensor correlation`);
  }

  if (travelCostCategory === 'LOW') {
    decisionReasons.push(`Direct adjacent corridor (${travelCostMeters}m traversal)`);
  } else {
    decisionReasons.push(`Reachable target corridor (${travelCostMeters}m traversal)`);
  }

  if (hazardRisk === 'LOW') {
    decisionReasons.push(`Low environmental hazard risk (${zone.hazardScore}%)`);
  } else if (hazardRisk === 'MODERATE') {
    decisionReasons.push(`Moderate terrain hazard (${zone.hazardScore}%)`);
  } else {
    decisionReasons.push(`Elevated hazard risk (${zone.hazardScore}%)`);
  }

  if (isUnvisited) {
    decisionReasons.push(`Unsearched priority candidate`);
  }

  return {
    targetZone: zone,
    priorityScore,
    expectedSurvivorEvidence,
    expectedProbabilityScore: expectedProb,
    evidenceStrength,
    hazardRisk,
    travelCostMeters,
    travelCostCategory,
    decisionReasons,
    components: {
      survivorContribution,
      evidenceContribution,
      explorationBonus,
      hazardPenalty,
      travelCostPenalty,
    },
  };
}

/**
 * Evaluates all eligible candidate zones in the 6x6 grid and selects the optimal next search destination.
 * 
 * Strict Phase 2B Rules:
 * - Excludes blocked zones (e.g. E2, B4 collapsed slabs; WATER_DEEP flood channel)
 * - Excludes current rover zone
 * - Excludes already visited/searched zones (prevents revisit loops)
 * - Selects highest priority reachable unvisited sector
 */
export function selectNextBestSearchZone(
  grid: Zone[][],
  currentRoverRow: number,
  currentRoverCol: number,
  mode: DisasterMode
): SearchDecision | null {
  const candidates: SearchDecision[] = [];

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const zone = grid[r][c];

      // 1. Exclude blocked / impassable zones
      if (!zone.isAccessible) continue;

      // 2. Exclude current rover zone
      if (zone.row === currentRoverRow && zone.col === currentRoverCol) continue;

      // 3. Exclude already visited zones (revisit queues are NOT in Phase 2B)
      if (zone.searchStatus !== 'UNSEARCHED') continue;

      // 4. Calculate deterministic priority
      const decision = evaluateZonePriority(zone, currentRoverRow, currentRoverCol, mode);
      candidates.push(decision);
    }
  }

  if (candidates.length === 0) {
    // All accessible zones searched! Mission is complete.
    return null;
  }

  // 5. Rank candidates: descending by priorityScore
  // Tie-breaker: lower travel cost, then lower row, then lower col (100% deterministic)
  candidates.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    if (a.travelCostMeters !== b.travelCostMeters) {
      return a.travelCostMeters - b.travelCostMeters;
    }
    if (a.targetZone.row !== b.targetZone.row) {
      return a.targetZone.row - b.targetZone.row;
    }
    return a.targetZone.col - b.targetZone.col;
  });

  return candidates[0];
}
