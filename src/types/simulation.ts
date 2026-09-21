// Types for RES-Q ROVER Simulation and AI System

export type DisasterMode = 'EARTHQUAKE' | 'FLOOD';

export type RoverState =
  | 'IDLE'
  | 'SEARCHING'
  | 'PAUSED'
  | 'COMPLETE'
  | 'SCANNING'
  | 'NAVIGATING'
  | 'INVESTIGATING'
  | 'DEEP_SCAN'
  | 'SURVIVOR_DETECTED'
  | 'HAZARD_DETECTED'
  | 'REVISITING'
  | 'MISSION_COMPLETE';

export type SearchStrategy = 'ADAPTIVE' | 'CONVENTIONAL';

export type ConfidenceCategory = 'LOW_EVIDENCE' | 'VERIFY' | 'HIGH_PROBABILITY';

export interface OpticalSensorReading {
  confidence: number; // 0 - 100%
  visualStatus: 'CLEAR' | 'PARTIAL' | 'OBSTRUCTED' | 'NO_CONFIRMATION';
  humanVisible: boolean;
  obstructionFactor: number; // 0 (clear) to 1.0 (buried under rubble)
}

export interface ThermalSensorReading {
  anomalyScore: number; // 0 - 100%
  temperatureC: number; // e.g. 18°C ambient, 36.5°C body
  ambientTempC: number;
  status: 'NONE' | 'WEAK' | 'STRONG';
}

export interface CO2SensorReading {
  currentPpm: number; // e.g. 420 to 800+
  baselinePpm: number; // e.g. 415
  deltaPpm: number; // current - baseline
  confidenceContribution: number; // 0 - 100%
  elevated: boolean;
  disclaimer: string;
}

export interface AudioSensorReading {
  anomalyScore: number; // 0 - 100%
  soundType: 'SILENT' | 'AMBIENT_NOISE' | 'POSSIBLE_KNOCKING' | 'HUMAN_VOICE' | 'REPEATED_PATTERN';
  frequencyHz: number;
  decibels: number;
}

export interface SpatialLidarReading {
  distanceM: number;
  obstacleDetected: boolean;
  microMotionDetected: boolean; // Doppler respiratory/movement detection
  pathClear: boolean;
  spatialAnomalyScore: number; // 0 - 100%
}

export interface UltrasonicReading {
  obstacleDistanceM: number;
  clearPath: boolean;
  proximityAlert: boolean;
}

export interface WaterDepthReading {
  depthM: number; // 0.0 to 3.0m
  safeOperatingRange: boolean; // safe if <= 0.8m for amphibian chassis
  highRisk: boolean; // > 1.2m
}

export interface EnvironmentalHazardReading {
  hazardLevel: 'SAFE' | 'CAUTION' | 'DANGEROUS';
  hazardType: 'NONE' | 'UNSTABLE_RUBBLE' | 'DEEP_WATER' | 'HAZARDOUS_GAS' | 'HIGH_TEMP' | 'BLOCKED_CREVICE';
  riskScore: number; // 0 - 100%
}

export interface SensorTelemetry {
  optical: OpticalSensorReading;
  thermal: ThermalSensorReading;
  co2: CO2SensorReading;
  audio: AudioSensorReading;
  spatialLidar: SpatialLidarReading;
  ultrasonic: UltrasonicReading;
  waterDepth: WaterDepthReading;
  hazard: EnvironmentalHazardReading;
  timestamp: number;
}

export interface SensorWeights {
  thermal: number;
  audio: number;
  co2: number;
  spatial: number;
  optical: number;
}

export interface SensorFusionResult {
  fusedProbability: number; // 0 - 100%
  confidenceCategory: ConfidenceCategory;
  contributions: {
    thermal: number;
    audio: number;
    co2: number;
    spatial: number;
    optical: number;
  };
  weightsUsed: SensorWeights;
  synergyBonus: number;
  disclaimer: string;
}

export type SurvivorConfidence = 'LOW' | 'MODERATE' | 'HIGH';

export interface EvidenceExplanation {
  thermal: 'positive' | 'moderate' | 'weak' | 'negative';
  audio: 'positive' | 'moderate' | 'weak' | 'negative';
  co2Delta: 'positive' | 'moderate' | 'weak' | 'negative';
  camera: 'positive' | 'moderate' | 'weak' | 'negative';
  spatial: 'positive' | 'moderate' | 'weak' | 'negative';
  hazard: 'low' | 'moderate' | 'high';
}

export interface SurvivorAssessment {
  zoneId: string;
  survivorProbability: number; // 0 - 100%
  evidenceStrength: number; // 0 - 100%
  confidence: SurvivorConfidence; // 'LOW' | 'MODERATE' | 'HIGH'
  hazardPenalty: number;
  contributions: {
    thermal: number;
    audio: number;
    co2Delta: number;
    camera: number;
    spatial: number;
  };
  explanation: EvidenceExplanation;
  disclaimer: string;
  timestamp: number;
}

export interface Zone {
  id: string; // "A1", "C3", etc.
  row: number; // 0 - 5
  col: number; // 0 - 5
  label: string;
  terrainType: 'CLEAR' | 'RUBBLE' | 'COLLAPSED_SLAB' | 'WATER_SHALLOW' | 'WATER_DEEP' | 'SUBMERGED_STRUCTURE' | 'CAVITY_VOID';
  hazardScore: number; // 0 - 100
  hazardType: string;
  isAccessible: boolean;

  // Ground Truth for simulation engine
  hasSurvivor: boolean;
  survivorDetails?: {
    id: string;
    description: string;
    buriedUnderRubble: boolean;
    onSubmergedRooftop: boolean;
    condition: 'RESPONSIVE' | 'WEAK_VITAL' | 'TRAPPED';
  };
  isDecoyAnomaly?: boolean; // For False Alarm demonstration (e.g. heated generator pipe)
  decoyDescription?: string;

  // Rover Perception & AI State
  searchStatus: 'UNSEARCHED' | 'SEARCHING' | 'SEARCHED_CLEAR' | 'UNRESOLVED' | 'DEEP_SCANNING' | 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE' | 'FALSE_ALARM';
  estimatedProbability: number; // 0 - 100%
  sensorData?: SensorTelemetry;
  fusionResult?: SensorFusionResult;
  survivorAssessment?: SurvivorAssessment;
  deepScanPasses: number;
  deepScanResult?: DeepScanResult;
  finalProbability?: number;
  finalStatus?: DeepScanStatus;
  priorityScore: number;
  priorityReason: string;
  revisitCount: number;
  inRevisitQueue: boolean;
  lastScannedAt?: number;
}

export type DeepScanStatus = 'HIGH-CONFIDENCE SURVIVOR CANDIDATE' | 'UNRESOLVED ZONE';
export type SensorChangeDirection = 'INCREASED' | 'DECREASED' | 'SIMILAR';

export interface SensorChannelChange {
  initial: number;
  updated: number;
  change: SensorChangeDirection;
}

export interface DeepScanResult {
  zoneId: string;
  initialProbability: number;
  deepScanProbability: number;
  initialEvidenceStrength: number;
  deepScanEvidenceStrength: number;
  probabilityChange: number; // e.g. +8 or -35
  confidence: SurvivorConfidence; // 'LOW' | 'MODERATE' | 'HIGH'
  status: DeepScanStatus;
  sensorChanges: {
    thermal: SensorChannelChange;
    audio: SensorChannelChange;
    co2: SensorChannelChange;
    spatial: SensorChannelChange;
    camera: SensorChannelChange;
  };
  timestamp: number;
}

export interface SearchDecision {
  targetZone: Zone;
  priorityScore: number; // 0 - 100 clamped
  expectedSurvivorEvidence: 'LOW' | 'MODERATE' | 'HIGH';
  expectedProbabilityScore: number; // 0 - 100 internal expected evidence
  evidenceStrength: number; // 0 - 100
  hazardRisk: 'LOW' | 'MODERATE' | 'HIGH';
  travelCostMeters: number; // Manhattan distance * 5m
  travelCostCategory: 'LOW' | 'MODERATE' | 'HIGH';
  decisionReasons: string[];
  components: {
    survivorContribution: number;
    evidenceContribution: number;
    explorationBonus: number;
    hazardPenalty: number;
    travelCostPenalty: number;
  };
}

export type PriorityEvaluation = SearchDecision;

export type IncidentAlertType =
  | 'HIGH_PROBABILITY_SURVIVOR'
  | 'DEEP_SCANNED_CANDIDATE'
  | 'UNRESOLVED_ANOMALY'
  | 'HIGH_HAZARD_SECTOR';

export interface TacticalIncidentAlert {
  id: string;
  zoneId: string;
  type: IncidentAlertType;
  title: string;
  finalProbability?: number;
  confidence?: 'LOW' | 'MODERATE' | 'HIGH';
  status: string; // "SURVIVOR CANDIDATE", "UNRESOLVED", "HIGH HAZARD", "HIGH-PROBABILITY ANOMALY"
  hazardSeverity?: 'LOW' | 'MODERATE' | 'HIGH';
  hazardType?: string;
  timestamp: string;
  relativeSeconds: number;
  detail?: string;
}

export interface SurvivorAlertData {
  alertId: string;
  survivorId: string;
  zoneId: string;
  zoneCoordinates: { row: number; col: number };
  estimatedProbability: number;
  evidenceBreakdown: string[];
  hazardLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendedAction: string;
  timestamp: number;
  acknowledged: boolean;
  triagePriority: 'IMMEDIATE' | 'URGENT' | 'STABLE';
}

export type MissionEventType =
  | 'MISSION_STARTED'
  | 'ZONE_ENTERED'
  | 'SENSOR_ANOMALY'
  | 'HIGH_PROBABILITY_ZONE'
  | 'DEEP_SCAN_STARTED'
  | 'SURVIVOR_CANDIDATE_IDENTIFIED'
  | 'UNRESOLVED_ANOMALY'
  | 'HIGH_HAZARD'
  | 'MISSION_PAUSED'
  | 'MISSION_RESUMED'
  | 'MISSION_COMPLETED';

export interface MissionEventLog {
  id: string;
  timestamp: string;
  relativeSeconds: number;
  zoneId?: string;
  type: MissionEventType;
  message: string;
  detail?: string;
  probability?: number;
  hazardScore?: number;
  hazardType?: string;
}

export interface MissionMetrics {
  missionDurationSec: number;
  totalZones: number;
  zonesSearched: number;
  visitedZones: number;
  unvisitedZones: number;
  coveragePercentage: number;
  potentialSurvivorsFound: number;
  confirmedSurvivors?: number;
  survivorCandidates: number;
  falseAlarmsRejected: number;
  unresolvedZonesRemaining: number;
  deepScansExecuted: number;
  revisitsExecuted: number;
  totalDistanceMeters: number;
  hazardEncountersAvoided: number;
  timeToFirstSurvivorSec: number | null;
}

export interface RoverKinematics {
  x: number; // Grid continuous x (0 to 5)
  y: number; // Grid continuous y (0 to 5)
  targetRow: number;
  targetCol: number;
  currentZoneId: string;
  headingRad: number;
  speed: number;
  batteryPct: number;
  signalStrengthPct: number;
  isMoving: boolean;
  pathTrail: Array<{ x: number; y: number }>;
}

export interface ComparisonBenchmark {
  conventional: {
    name: 'Conventional Area-by-Area Raster Sweep';
    steps: number;
    timeSec: number;
    timeToFirstSurvivorSec: number;
    survivorsFound: number;
    unnecessaryZonesSearched: number;
    hazardExposureCount: number;
    coveragePct: number;
  };
  adaptive: {
    name: 'RES-Q Adaptive Multi-Sensor Priority Search';
    steps: number;
    timeSec: number;
    timeToFirstSurvivorSec: number;
    survivorsFound: number;
    unnecessaryZonesSearched: number;
    hazardExposureCount: number;
    coveragePct: number;
  };
}
