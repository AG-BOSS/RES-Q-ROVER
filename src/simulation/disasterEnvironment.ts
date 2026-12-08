// Disaster Environment Grid Generator for RES-Q ROVER
// Builds simulated 6x6 disaster matrices (Earthquake rubble vs Flood bathymetry)

import { DisasterMode, Zone, SensorTelemetry } from '../types/simulation';
import { calculateCO2Contribution, fuseSensorData } from '../ai/sensorFusion';

export const GRID_ROWS = 6;
export const GRID_COLS = 6;
export const COL_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Creates default ambient sensor baseline telemetry
 */
export function createAmbientSensors(mode: DisasterMode, custom?: Partial<SensorTelemetry>): SensorTelemetry {
  const baseCO2 = 415;
  const currentCO2 = 418;
  const co2Calc = calculateCO2Contribution(currentCO2, baseCO2);

  return {
    optical: {
      confidence: 0,
      visualStatus: 'NO_CONFIRMATION',
      humanVisible: false,
      obstructionFactor: mode === 'EARTHQUAKE' ? 0.3 : 0.1,
    },
    thermal: {
      anomalyScore: 4,
      temperatureC: 18.2,
      ambientTempC: 18.0,
      status: 'NONE',
    },
    co2: {
      currentPpm: currentCO2,
      baselinePpm: baseCO2,
      deltaPpm: co2Calc.deltaPpm,
      confidenceContribution: co2Calc.contributionScore,
      elevated: co2Calc.elevated,
      disclaimer: 'CO2 elevation is supporting evidence and is not sufficient for standalone survivor confirmation.',
    },
    audio: {
      anomalyScore: 3,
      soundType: 'AMBIENT_NOISE',
      frequencyHz: 120,
      decibels: 42,
    },
    spatialLidar: {
      distanceM: 4.5,
      obstacleDetected: false,
      microMotionDetected: false,
      pathClear: true,
      spatialAnomalyScore: 2,
    },
    ultrasonic: {
      obstacleDistanceM: 3.8,
      clearPath: true,
      proximityAlert: false,
    },
    waterDepth: {
      depthM: mode === 'FLOOD' ? 0.4 : 0.0,
      safeOperatingRange: true,
      highRisk: false,
    },
    hazard: {
      hazardLevel: 'SAFE',
      hazardType: 'NONE',
      riskScore: 5,
    },
    timestamp: Date.now(),
    ...custom,
  };
}

/**
 * Generates realistic sensor readings for a zone based on whether a survivor or hazard is present
 */
export function generateZoneSensors(
  mode: DisasterMode,
  zone: Partial<Zone>,
  ambientNoise: number = 0
): SensorTelemetry {
  const baseSensors = createAmbientSensors(mode);

  if (zone.hasSurvivor && zone.survivorDetails) {
    if (zone.survivorDetails.buriedUnderRubble) {
      // Earthquake hidden survivor: Camera is completely blocked, but Thermal, Audio, CO2 penetrate!
      baseSensors.optical = {
        confidence: 0,
        visualStatus: 'OBSTRUCTED',
        humanVisible: false,
        obstructionFactor: 1.0, // 100% blocked by collapsed concrete slab
      };
      baseSensors.thermal = {
        anomalyScore: 84 + Math.round(ambientNoise * 4),
        temperatureC: 34.8,
        ambientTempC: 18.0,
        status: 'STRONG',
      };
      const co2Val = 725 + Math.round(ambientNoise * 20);
      const co2Calc = calculateCO2Contribution(co2Val, 415);
      baseSensors.co2 = {
        currentPpm: co2Val,
        baselinePpm: 415,
        deltaPpm: co2Calc.deltaPpm,
        confidenceContribution: co2Calc.contributionScore,
        elevated: co2Calc.elevated,
        disclaimer: 'CO2 elevation is supporting evidence and is not sufficient for standalone survivor confirmation.',
      };
      baseSensors.audio = {
        anomalyScore: 78 + Math.round(ambientNoise * 5),
        soundType: 'POSSIBLE_KNOCKING',
        frequencyHz: 420,
        decibels: 58,
      };
      baseSensors.spatialLidar = {
        distanceM: 2.1,
        obstacleDetected: true,
        microMotionDetected: true, // Respiratory chest excursion detected behind rubble void
        pathClear: false,
        spatialAnomalyScore: 82,
      };
      baseSensors.ultrasonic = {
        obstacleDistanceM: 1.2,
        clearPath: false,
        proximityAlert: true,
      };
    } else if (zone.survivorDetails.onSubmergedRooftop) {
      // Flood stranded survivor: Visible on rooftop/attic, thermal contrast against cold water
      baseSensors.optical = {
        confidence: 76 + Math.round(ambientNoise * 6),
        visualStatus: 'PARTIAL',
        humanVisible: true,
        obstructionFactor: 0.15,
      };
      baseSensors.thermal = {
        anomalyScore: 88 + Math.round(ambientNoise * 4),
        temperatureC: 36.2,
        ambientTempC: 14.5,
        status: 'STRONG',
      };
      const co2Val = 640 + Math.round(ambientNoise * 15);
      const co2Calc = calculateCO2Contribution(co2Val, 415);
      baseSensors.co2 = {
        currentPpm: co2Val,
        baselinePpm: 415,
        deltaPpm: co2Calc.deltaPpm,
        confidenceContribution: co2Calc.contributionScore,
        elevated: co2Calc.elevated,
        disclaimer: 'CO2 elevation is supporting evidence and is not sufficient for standalone survivor confirmation.',
      };
      baseSensors.audio = {
        anomalyScore: 68 + Math.round(ambientNoise * 8),
        soundType: 'HUMAN_VOICE',
        frequencyHz: 750,
        decibels: 52,
      };
      baseSensors.spatialLidar = {
        distanceM: 3.4,
        obstacleDetected: false,
        microMotionDetected: true,
        pathClear: true,
        spatialAnomalyScore: 75,
      };
      baseSensors.waterDepth = {
        depthM: 0.7,
        safeOperatingRange: true,
        highRisk: false,
      };
    } else {
      // Generic trapped survivor
      baseSensors.optical = {
        confidence: 45,
        visualStatus: 'PARTIAL',
        humanVisible: true,
        obstructionFactor: 0.5,
      };
      baseSensors.thermal = {
        anomalyScore: 80,
        temperatureC: 35.5,
        ambientTempC: 18.0,
        status: 'STRONG',
      };
      const co2Val = 680;
      const co2Calc = calculateCO2Contribution(co2Val, 415);
      baseSensors.co2 = {
        currentPpm: co2Val,
        baselinePpm: 415,
        deltaPpm: co2Calc.deltaPpm,
        confidenceContribution: co2Calc.contributionScore,
        elevated: co2Calc.elevated,
        disclaimer: 'CO2 elevation is supporting evidence and is not sufficient for standalone survivor confirmation.',
      };
      baseSensors.audio = {
        anomalyScore: 74,
        soundType: 'REPEATED_PATTERN',
        frequencyHz: 310,
        decibels: 54,
      };
      baseSensors.spatialLidar = {
        distanceM: 2.8,
        obstacleDetected: true,
        microMotionDetected: true,
        pathClear: false,
        spatialAnomalyScore: 78,
      };
    }
  } else if (zone.isDecoyAnomaly) {
    // False Alarm Decoy (e.g. heated generator pipe or battery bank)
    // Initial readings mimic possible trapped anomaly
    baseSensors.thermal = {
      anomalyScore: 88,
      temperatureC: 44.2, // High heat anomaly
      ambientTempC: 18.0,
      status: 'STRONG',
    };
    baseSensors.optical = {
      confidence: 30,
      visualStatus: 'PARTIAL',
      humanVisible: false,
      obstructionFactor: 0.5,
    };
    baseSensors.audio = {
      anomalyScore: 72, // Rhythmic knocking / vibration mimic from generator pump
      soundType: 'REPEATED_PATTERN',
      frequencyHz: 120,
      decibels: 52,
    };
    const co2Val = 580; // Local exhaust accumulation
    const co2Calc = calculateCO2Contribution(co2Val, 415);
    baseSensors.co2 = {
      currentPpm: co2Val,
      baselinePpm: 415,
      deltaPpm: co2Calc.deltaPpm,
      confidenceContribution: co2Calc.contributionScore,
      elevated: co2Calc.elevated,
      disclaimer: 'CO2 elevation is supporting evidence and is not sufficient for standalone survivor confirmation.',
    };
    baseSensors.spatialLidar = {
      distanceM: 2.0,
      obstacleDetected: true,
      microMotionDetected: false, // NO respiratory movement
      pathClear: false,
      spatialAnomalyScore: 66,
    };
  } else if (zone.hazardScore && zone.hazardScore > 50) {
    // Hazardous zone without survivor
    baseSensors.hazard = {
      hazardLevel: zone.hazardScore > 75 ? 'DANGEROUS' : 'CAUTION',
      hazardType: (zone.hazardType as any) || (mode === 'FLOOD' ? 'DEEP_WATER' : 'UNSTABLE_RUBBLE'),
      riskScore: zone.hazardScore,
    };
    if (mode === 'FLOOD') {
      baseSensors.waterDepth = {
        depthM: 2.2,
        safeOperatingRange: false,
        highRisk: true,
      };
    }
  }

  return baseSensors;
}

/**
 * Creates an Earthquake disaster environment grid
 */
export function createEarthquakeGrid(): Zone[][] {
  const grid: Zone[][] = [];

  for (let r = 0; r < GRID_ROWS; r++) {
    const row: Zone[] = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const id = `${COL_LETTERS[c]}${r + 1}`;
      
      // Default clear zone
      const zone: Zone = {
        id,
        row: r,
        col: c,
        label: id,
        terrainType: 'CLEAR',
        hazardScore: 10,
        hazardType: 'NONE',
        isAccessible: true,
        hasSurvivor: false,
        searchStatus: 'UNSEARCHED',
        estimatedProbability: 4,
        deepScanPasses: 0,
        priorityScore: 0,
        priorityReason: '',
        revisitCount: 0,
        inRevisitQueue: false,
      };

      // Environmental layout for Earthquake
      // Collapsed building core at C3, C4, D3, D4
      if ((r === 2 || r === 3) && (c === 2 || c === 3)) {
        zone.terrainType = 'RUBBLE';
        zone.hazardScore = 35;
        zone.hazardType = 'UNSTABLE_RUBBLE';
      }

      // Dangerous structural collapse at E2 and B4
      if ((r === 1 && c === 4) || (r === 3 && c === 1)) {
        zone.terrainType = 'COLLAPSED_SLAB';
        zone.hazardScore = 85;
        zone.hazardType = 'UNSTABLE_RUBBLE';
        zone.isAccessible = false;
      }

      // Toxic gas / gas main rupture at F4
      if (r === 3 && c === 5) {
        zone.hazardScore = 80;
        zone.hazardType = 'HAZARDOUS_GAS';
      }

      // Deep void cavity at D2
      if (r === 1 && c === 3) {
        zone.terrainType = 'CAVITY_VOID';
        zone.hazardScore = 30;
        zone.hazardType = 'UNSTABLE_RUBBLE';
      }

      // SURVIVOR 1: Hidden under rubble at C3
      if (r === 2 && c === 2) {
        zone.hasSurvivor = true;
        zone.survivorDetails = {
          id: 'SURV-01',
          description: 'Adult trapped in subterranean concrete void under fallen ceiling slab',
          buriedUnderRubble: true,
          onSubmergedRooftop: false,
          condition: 'RESPONSIVE',
        };
        zone.estimatedProbability = 18; // Bleed through perimeter
      }

      // SURVIVOR 2: Trapped in collapsed office corner at E5
      if (r === 4 && c === 4) {
        zone.hasSurvivor = true;
        zone.survivorDetails = {
          id: 'SURV-02',
          description: 'Worker conscious, leg pinned by collapsed structural steel pillar',
          buriedUnderRubble: true,
          onSubmergedRooftop: false,
          condition: 'TRAPPED',
        };
        zone.estimatedProbability = 14;
      }

      // DECOY FALSE ALARM at B2: Hot steam pipe / ruptured heating unit
      if (r === 1 && c === 1) {
        zone.isDecoyAnomaly = true;
        zone.decoyDescription = 'Sub-floor thermal heat pipe rupture (non-biological anomaly)';
        zone.estimatedProbability = 20; // High initial thermal creates suspicious perimeter
      }

      // Pre-compute initial simulated sensors & fusion
      zone.sensorData = generateZoneSensors('EARTHQUAKE', zone);
      zone.fusionResult = fuseSensorData(zone.sensorData, 'EARTHQUAKE');

      row.push(zone);
    }
    grid.push(row);
  }

  return grid;
}

/**
 * Creates a Flood disaster environment grid
 */
export function createFloodGrid(): Zone[][] {
  const grid: Zone[][] = [];

  for (let r = 0; r < GRID_ROWS; r++) {
    const row: Zone[] = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const id = `${COL_LETTERS[c]}${r + 1}`;
      
      const zone: Zone = {
        id,
        row: r,
        col: c,
        label: id,
        terrainType: 'WATER_SHALLOW',
        hazardScore: 15,
        hazardType: 'NONE',
        isAccessible: true,
        hasSurvivor: false,
        searchStatus: 'UNSEARCHED',
        estimatedProbability: 5,
        deepScanPasses: 0,
        priorityScore: 0,
        priorityReason: '',
        revisitCount: 0,
        inRevisitQueue: false,
      };

      // Deep river channel running diagonally A3, B3, D4, E5, F5 (impassable
      // deep water). C4 is the shallow wading ford across the channel: without
      // a crossing, the channel would split the grid into two regions no
      // ground rover could travel between.
      if (
        (r === 2 && (c === 0 || c === 1)) ||
        (r === 3 && c === 3) ||
        (r === 4 && (c === 4 || c === 5))
      ) {
        zone.terrainType = 'WATER_DEEP';
        zone.hazardScore = 88;
        zone.hazardType = 'DEEP_WATER';
        zone.isAccessible = false; // Impassable for standard ground/shallow wading
      }

      // Shallow wading ford at C4 (safe operating depth, moderate hazard)
      if (r === 3 && c === 2) {
        zone.terrainType = 'WATER_SHALLOW';
        zone.hazardScore = 45;
        zone.hazardType = 'DEEP_WATER';
        zone.isAccessible = true;
      }

      // Submerged buildings at B2, D2, E3
      if ((r === 1 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 4)) {
        zone.terrainType = 'SUBMERGED_STRUCTURE';
        zone.hazardScore = 45;
        zone.hazardType = 'BLOCKED_CREVICE';
      }

      // SURVIVOR 1: Stranded on partially submerged warehouse roof at B5
      if (r === 4 && c === 1) {
        zone.hasSurvivor = true;
        zone.survivorDetails = {
          id: 'SURV-FL-01',
          description: 'Two civilians waving distress beacon on submerged residence roof',
          buriedUnderRubble: false,
          onSubmergedRooftop: true,
          condition: 'RESPONSIVE',
        };
        zone.estimatedProbability = 22;
      }

      // SURVIVOR 2: Clinging to debris barrier at E2
      if (r === 1 && c === 4) {
        zone.hasSurvivor = true;
        zone.survivorDetails = {
          id: 'SURV-FL-02',
          description: 'Hypothermic civilian trapped against floating debris accumulation',
          buriedUnderRubble: false,
          onSubmergedRooftop: false,
          condition: 'WEAK_VITAL',
        };
        zone.estimatedProbability = 16;
      }

      zone.sensorData = generateZoneSensors('FLOOD', zone);
      zone.fusionResult = fuseSensorData(zone.sensorData, 'FLOOD');

      row.push(zone);
    }
    grid.push(row);
  }

  return grid;
}
