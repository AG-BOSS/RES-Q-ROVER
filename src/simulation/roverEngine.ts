// Core Simulation Engine for RES-Q ROVER (Phase 1: Deterministic Search & Raw Telemetry)

import {
  DisasterMode,
  RoverState,
  Zone,
  SensorTelemetry,
  SensorFusionResult,
  SurvivorAlertData,
  MissionEventLog,
  MissionEventType,
  MissionMetrics,
  RoverKinematics,
  SearchStrategy,
  SurvivorAssessment,
  SearchDecision,
  DeepScanResult,
  TacticalIncidentAlert,
  IncidentAlertType,
} from '../types/simulation';
import { generateZoneSensors, createEarthquakeGrid, createFloodGrid } from './disasterEnvironment';
import { calculateSurvivorAssessment } from '../ai/sensorFusion';
import { selectNextBestSearchZone } from '../ai/adaptiveSearch';
import { shouldTriggerDeepScan, executeDeepScan } from '../ai/deepScan';
import { soundEffects } from './soundEffects';

export interface SimulationSnapshot {
  mode: DisasterMode;
  state: RoverState;
  strategy: SearchStrategy;
  grid: Zone[][];
  kinematics: RoverKinematics;
  currentZone: Zone | null;
  targetZone: Zone | null;
  activeSensors: SensorTelemetry;
  currentAssessment: SurvivorAssessment | null;
  assessedZonesHistory: SurvivorAssessment[];
  currentFusion: SensorFusionResult | null;
  currentDecision: SearchDecision | null;
  priorityDecision: SearchDecision | null;
  currentDeepScan: DeepScanResult | null;
  isDeepScanning: boolean;
  tacticalAlerts: TacticalIncidentAlert[];
  survivorAlerts: SurvivorAlertData[];
  currentPendingAlert: SurvivorAlertData | null;
  missionLogs: MissionEventLog[];
  metrics: MissionMetrics;
  isPaused: boolean;
  simulationSpeed: number; // 0.5, 1, 2, 4
  missionElapsedSeconds: number;
}

export type SimulationListener = (snapshot: SimulationSnapshot) => void;

/**
 * Generate 6x6 serpentine (lawnmower) path so adjacent waypoints are always continuous neighbors
 */
function getSerpentineRasterPath(): Array<{ row: number; col: number }> {
  const path: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < 6; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < 6; c++) {
        path.push({ row: r, col: c });
      }
    } else {
      for (let c = 5; c >= 0; c--) {
        path.push({ row: r, col: c });
      }
    }
  }
  return path;
}

export class RoverSimulationEngine {
  private mode: DisasterMode = 'EARTHQUAKE';
  private state: RoverState = 'IDLE';
  private strategy: SearchStrategy = 'CONVENTIONAL';
  private grid: Zone[][] = [];
  private kinematics: RoverKinematics = {
    x: 0,
    y: 0,
    targetRow: 0,
    targetCol: 0,
    currentZoneId: 'A1',
    headingRad: 0,
    speed: 1.0,
    batteryPct: 99,
    signalStrengthPct: 95,
    isMoving: false,
    pathTrail: [{ x: 0, y: 0 }],
  };

  private currentZone: Zone | null = null;
  private targetZone: Zone | null = null;
  private activeSensors: SensorTelemetry;
  private currentAssessment: SurvivorAssessment | null = null;
  private assessedZonesHistory: SurvivorAssessment[] = [];
  private currentDecision: SearchDecision | null = null;
  private currentDeepScan: DeepScanResult | null = null;
  private isDeepScanning: boolean = false;
  private deepScanTicksRemaining: number = 0;
  private missionLogs: MissionEventLog[] = [];
  private tacticalAlerts: TacticalIncidentAlert[] = [];
  private isPaused: boolean = true;
  private simulationSpeed: number = 1.0;
  private missionElapsedSeconds: number = 0;
  private listeners: Set<SimulationListener> = new Set();
  private timerInterval: any = null;

  // Deterministic raster path execution
  private rasterPath: Array<{ row: number; col: number }> = getSerpentineRasterPath();
  private pathIndex: number = 0;
  private distanceTraversedMeters: number = 0;

  private metrics: MissionMetrics = {
    missionDurationSec: 0,
    totalZones: 36,
    zonesSearched: 1,
    visitedZones: 1,
    unvisitedZones: 35,
    coveragePercentage: 3,
    potentialSurvivorsFound: 0,
    confirmedSurvivors: 0,
    survivorCandidates: 0,
    falseAlarmsRejected: 0,
    unresolvedZonesRemaining: 0,
    deepScansExecuted: 0,
    revisitsExecuted: 0,
    totalDistanceMeters: 0,
    hazardEncountersAvoided: 0,
    timeToFirstSurvivorSec: null,
  };

  constructor() {
    this.grid = createEarthquakeGrid();
    this.currentZone = this.grid[0][0];
    this.currentZone.searchStatus = 'SEARCHED_CLEAR';
    this.activeSensors = generateZoneSensors('EARTHQUAKE', this.grid[0][0]);
    this.currentAssessment = calculateSurvivorAssessment(this.activeSensors, 'EARTHQUAKE', this.grid[0][0].id);
    this.grid[0][0].survivorAssessment = this.currentAssessment;
    this.grid[0][0].estimatedProbability = this.currentAssessment.survivorProbability;
    this.assessedZonesHistory = [this.currentAssessment];
    this.currentDecision = selectNextBestSearchZone(this.grid, 0, 0, this.mode);
    this.currentDeepScan = null;
    this.isDeepScanning = false;
    this.deepScanTicksRemaining = 0;
    this.updateCoverageMetrics();
  }

  public subscribe(listener: SimulationListener): () => void {
    this.listeners.add(listener);
    this.notify();
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const snapshot = this.getSnapshot();
    this.listeners.forEach(cb => cb(snapshot));
  }

  public getSnapshot(): SimulationSnapshot {
    return {
      mode: this.mode,
      state: this.state,
      strategy: this.strategy,
      grid: this.grid,
      kinematics: { ...this.kinematics, pathTrail: [...this.kinematics.pathTrail] },
      currentZone: this.currentZone ? { ...this.currentZone } : null,
      targetZone: this.targetZone ? { ...this.targetZone } : null,
      activeSensors: { ...this.activeSensors },
      currentAssessment: this.currentAssessment ? { ...this.currentAssessment } : null,
      assessedZonesHistory: [...this.assessedZonesHistory],
      currentFusion: null,
      currentDecision: this.currentDecision ? { ...this.currentDecision } : null,
      priorityDecision: this.currentDecision ? { ...this.currentDecision } : null,
      currentDeepScan: this.currentDeepScan ? { ...this.currentDeepScan } : null,
      isDeepScanning: this.isDeepScanning,
      tacticalAlerts: [...this.tacticalAlerts],
      survivorAlerts: [],
      currentPendingAlert: null,
      missionLogs: [...this.missionLogs],
      metrics: { ...this.metrics },
      isPaused: this.isPaused,
      simulationSpeed: this.simulationSpeed,
      missionElapsedSeconds: this.missionElapsedSeconds,
    };
  }

  public setDisasterMode(newMode: DisasterMode) {
    this.pause();
    this.mode = newMode;
    this.resetSimulation();
    this.notify();
  }

  public setSimulationSpeed(speed: number) {
    this.simulationSpeed = speed;
    this.kinematics.speed = speed;
    if (!this.isPaused) {
      this.restartTimer();
    }
    this.notify();
  }

  public setSearchStrategy(strategy: SearchStrategy) {
    this.strategy = strategy;
    this.notify();
  }

  private addLog(
    type: MissionEventType,
    message: string,
    detail?: string,
    zoneId?: string,
    probability?: number,
    hazardScore?: number,
    hazardType?: string
  ) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const logItem: MissionEventLog = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: timeStr,
      relativeSeconds: Math.round(this.missionElapsedSeconds),
      zoneId: zoneId || this.currentZone?.id,
      type,
      message,
      detail,
      probability,
      hazardScore,
      hazardType,
    };
    this.missionLogs.unshift(logItem);
    if (this.missionLogs.length > 100) {
      this.missionLogs.pop();
    }
  }

  private addIncidentAlert(
    zoneId: string,
    type: IncidentAlertType,
    title: string,
    status: string,
    finalProbability?: number,
    confidence?: 'LOW' | 'MODERATE' | 'HIGH',
    hazardSeverity?: 'LOW' | 'MODERATE' | 'HIGH',
    hazardType?: string,
    detail?: string
  ) {
    // If upgrading from initial scan to deep scan result, remove previous initial scan alert
    if (type === 'DEEP_SCANNED_CANDIDATE' || type === 'UNRESOLVED_ANOMALY') {
      this.tacticalAlerts = this.tacticalAlerts.filter(
        a => !(a.zoneId === zoneId && a.type === 'HIGH_PROBABILITY_SURVIVOR')
      );
    }

    // Avoid duplicate alerts for the same zone and type
    const exists = this.tacticalAlerts.some(a => a.zoneId === zoneId && a.type === type);
    if (exists) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    const alertItem: TacticalIncidentAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      zoneId,
      type,
      title,
      finalProbability,
      confidence,
      status,
      hazardSeverity,
      hazardType,
      timestamp: timeStr,
      relativeSeconds: Math.round(this.missionElapsedSeconds),
      detail,
    };

    this.tacticalAlerts.unshift(alertItem);
    if (this.tacticalAlerts.length > 40) {
      this.tacticalAlerts.pop();
    }
  }

  public start() {
    const isResuming = this.isPaused && this.state === 'PAUSED';
    if (this.state === 'COMPLETE') {
      this.resetSimulation();
    }
    const isNewMission = this.state === 'IDLE';

    this.isPaused = false;
    if (this.isDeepScanning) {
      this.state = 'DEEP_SCAN';
    } else {
      this.state = 'SEARCHING';
    }
    
    // Ensure origin zone is marked visited
    if (this.currentZone && this.currentZone.searchStatus === 'UNSEARCHED') {
      this.currentZone.searchStatus = 'SEARCHED_CLEAR';
      this.updateCoverageMetrics();
    }

    if (!this.targetZone && !this.isDeepScanning) {
      this.acquireNextWaypoint();
    }

    if (isResuming) {
      this.addLog(
        'MISSION_RESUMED',
        'Mission sweep resumed',
        'Kinematics propulsion and sensor polling active',
        this.currentZone?.id
      );
    } else if (isNewMission) {
      this.addLog(
        'MISSION_STARTED',
        `Mission reconnaissance started in ${this.mode} mode`,
        'Autonomous priority search and telemetry streaming active',
        this.currentZone?.id
      );
    }
    this.restartTimer();
    this.notify();
  }

  public pause() {
    this.isPaused = true;
    if (this.state === 'SEARCHING' || this.state === 'DEEP_SCAN') {
      this.state = 'PAUSED';
    }
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.kinematics.isMoving = false;
    this.addLog(
      'MISSION_PAUSED',
      'Mission paused by operator',
      'Kinematics frozen at current physical coordinates',
      this.currentZone?.id
    );
    this.notify();
  }

  public stop() {
    this.pause();
    this.state = 'IDLE';
    this.notify();
  }

  public resetSimulation() {
    this.pause();
    this.state = 'IDLE';
    this.grid = this.mode === 'EARTHQUAKE' ? createEarthquakeGrid() : createFloodGrid();
    this.pathIndex = 0;
    this.distanceTraversedMeters = 0;
    this.rasterPath = getSerpentineRasterPath();

    this.kinematics = {
      x: 0,
      y: 0,
      targetRow: 0,
      targetCol: 0,
      currentZoneId: 'A1',
      headingRad: 0,
      speed: this.simulationSpeed,
      batteryPct: 99,
      signalStrengthPct: 95,
      isMoving: false,
      pathTrail: [{ x: 0, y: 0 }],
    };

    this.currentZone = this.grid[0][0];
    this.currentZone.searchStatus = 'SEARCHED_CLEAR';
    this.targetZone = null;
    this.activeSensors = generateZoneSensors(this.mode, this.grid[0][0]);
    this.currentAssessment = calculateSurvivorAssessment(this.activeSensors, this.mode, this.grid[0][0].id);
    this.grid[0][0].survivorAssessment = this.currentAssessment;
    this.grid[0][0].estimatedProbability = this.currentAssessment.survivorProbability;
    this.assessedZonesHistory = [this.currentAssessment];
    this.currentDecision = selectNextBestSearchZone(this.grid, 0, 0, this.mode);
    this.currentDeepScan = null;
    this.isDeepScanning = false;
    this.deepScanTicksRemaining = 0;
    this.missionElapsedSeconds = 0;
    this.tacticalAlerts = [];

    this.metrics = {
      missionDurationSec: 0,
      totalZones: 36,
      zonesSearched: 1,
      visitedZones: 1,
      unvisitedZones: 35,
      coveragePercentage: 3,
      potentialSurvivorsFound: 0,
      confirmedSurvivors: 0,
      survivorCandidates: 0,
      falseAlarmsRejected: 0,
      unresolvedZonesRemaining: 0,
      deepScansExecuted: 0,
      revisitsExecuted: 0,
      totalDistanceMeters: 0,
      hazardEncountersAvoided: 0,
      timeToFirstSurvivorSec: null,
    };
    this.missionLogs = [];
    this.notify();
  }

  private restartTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    // High-resolution physics tick (50ms base / speed) for silky-smooth motion
    const intervalMs = Math.max(16, Math.round(50 / this.simulationSpeed));
    this.timerInterval = setInterval(() => {
      this.tick();
    }, intervalMs);
  }

  /**
   * Smooth physics and adaptive search navigation tick
   */
  public tick() {
    if (this.isPaused || (this.state !== 'SEARCHING' && this.state !== 'DEEP_SCAN')) return;

    // Advance mission clock (0.05 seconds per 50ms tick, scaled by speed)
    const dt = 0.05;
    this.missionElapsedSeconds += dt;
    this.metrics.missionDurationSec = Math.round(this.missionElapsedSeconds);

    // Subtle battery and signal fluctuation
    this.kinematics.batteryPct = Math.max(10, Math.round(99 - this.missionElapsedSeconds * 0.04));
    if (this.mode === 'EARTHQUAKE' && this.currentZone?.terrainType === 'RUBBLE') {
      this.kinematics.signalStrengthPct = Math.max(70, 88 - Math.round(Math.random() * 6));
    } else {
      this.kinematics.signalStrengthPct = Math.min(99, 93 + Math.round(Math.random() * 5));
    }

    // Phase 2C: Handle ongoing Deep Scan dwell
    if (this.isDeepScanning && this.currentZone && this.currentAssessment) {
      this.deepScanTicksRemaining--;
      if (this.deepScanTicksRemaining <= 0) {
        // Execute deterministic second-pass sensor re-sampling
        const { updatedSensors, result } = executeDeepScan(
          this.currentZone,
          this.activeSensors,
          this.currentAssessment,
          this.mode
        );

        this.activeSensors = updatedSensors;
        this.currentZone.sensorData = updatedSensors;

        // Recalculate in-situ assessment
        const newAssessment = calculateSurvivorAssessment(updatedSensors, this.mode, this.currentZone.id);
        this.currentAssessment = newAssessment;
        this.currentZone.survivorAssessment = newAssessment;
        this.currentZone.deepScanPasses = 1;
        this.currentZone.deepScanResult = result;
        this.currentZone.finalProbability = result.deepScanProbability;
        this.currentZone.finalStatus = result.status;
        this.currentZone.searchStatus =
          result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
            ? 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE'
            : 'UNRESOLVED';
        this.currentDeepScan = result;

        // Update assessed history
        const histIdx = this.assessedZonesHistory.findIndex(a => a.zoneId === newAssessment.zoneId);
        if (histIdx >= 0) {
          this.assessedZonesHistory[histIdx] = newAssessment;
        }

        soundEffects.playScanChirp();

        if (result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE') {
          this.addIncidentAlert(
            this.currentZone.id,
            'DEEP_SCANNED_CANDIDATE',
            `Survivor Candidate: Zone ${this.currentZone.id}`,
            'SURVIVOR CANDIDATE',
            result.deepScanProbability,
            result.confidence,
            this.currentZone.hazardScore >= 70 ? 'HIGH' : this.currentZone.hazardScore >= 40 ? 'MODERATE' : 'LOW',
            this.currentZone.hazardType,
            `Second-pass biometric corroboration achieved (${result.confidence} confidence, ${result.deepScanEvidenceStrength}% evidence strength).`
          );
          this.addLog(
            'SURVIVOR_CANDIDATE_IDENTIFIED',
            `Survivor candidate identified at ${this.currentZone.id} (${result.deepScanProbability}%)`,
            `Multi-spectral biometric corroboration verified (${result.confidence} confidence, ${result.deepScanEvidenceStrength}% evidence)`,
            this.currentZone.id,
            result.deepScanProbability
          );
        } else {
          this.addIncidentAlert(
            this.currentZone.id,
            'UNRESOLVED_ANOMALY',
            `Unresolved Anomaly: Zone ${this.currentZone.id}`,
            'UNRESOLVED',
            result.deepScanProbability,
            result.confidence,
            this.currentZone.hazardScore >= 70 ? 'HIGH' : this.currentZone.hazardScore >= 40 ? 'MODERATE' : 'LOW',
            this.currentZone.hazardType,
            `Secondary dwell analysis inconclusive. Probability shifted from ${result.initialProbability}% to ${result.deepScanProbability}%.`
          );
          this.addLog(
            'UNRESOLVED_ANOMALY',
            `Unresolved anomaly at ${this.currentZone.id} (${result.deepScanProbability}%)`,
            `Secondary dwell analysis inconclusive. Probability shifted to ${result.deepScanProbability}%.`,
            this.currentZone.id,
            result.deepScanProbability
          );
        }

        this.isDeepScanning = false;
        this.state = 'SEARCHING';

        // Pre-evaluate next priority candidate from current position
        const newRow = Math.round(this.kinematics.y);
        const newCol = Math.round(this.kinematics.x);
        this.currentDecision = selectNextBestSearchZone(this.grid, newRow, newCol, this.mode);
      }
      this.notify();
      return;
    }

    // If no target zone, choose the next highest priority unvisited reachable sector
    if (!this.targetZone) {
      this.acquireNextWaypoint();
    }

    if (this.targetZone) {
      this.stepTowardTarget(dt);
    }

    this.notify();
  }

  /**
   * Single-step execution for paused inspection
   */
  public stepOnce() {
    if (this.state === 'IDLE' || this.state === 'PAUSED' || this.state === 'SEARCHING' || this.state === 'DEEP_SCAN') {
      const wasPaused = this.isPaused;
      const prevState = this.state;
      this.isPaused = false;

      if (this.currentZone && this.currentZone.searchStatus === 'UNSEARCHED') {
        this.currentZone.searchStatus = 'SEARCHED_CLEAR';
        this.updateCoverageMetrics();
      }

      const dt = 0.05;
      this.missionElapsedSeconds += dt;
      this.metrics.missionDurationSec = Math.round(this.missionElapsedSeconds);

      // If deep scanning, progress the dwell ticks immediately
      if (this.isDeepScanning && this.currentZone && this.currentAssessment) {
        this.deepScanTicksRemaining = 0;
        const { updatedSensors, result } = executeDeepScan(
          this.currentZone,
          this.activeSensors,
          this.currentAssessment,
          this.mode
        );

        this.activeSensors = updatedSensors;
        this.currentZone.sensorData = updatedSensors;

        const newAssessment = calculateSurvivorAssessment(updatedSensors, this.mode, this.currentZone.id);
        this.currentAssessment = newAssessment;
        this.currentZone.survivorAssessment = newAssessment;
        this.currentZone.deepScanPasses = 1;
        this.currentZone.deepScanResult = result;
        this.currentZone.finalProbability = result.deepScanProbability;
        this.currentZone.finalStatus = result.status;
        this.currentZone.searchStatus =
          result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
            ? 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE'
            : 'UNRESOLVED';
        this.currentDeepScan = result;

        const histIdx = this.assessedZonesHistory.findIndex(a => a.zoneId === newAssessment.zoneId);
        if (histIdx >= 0) {
          this.assessedZonesHistory[histIdx] = newAssessment;
        }

        soundEffects.playScanChirp();

        if (result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE') {
          this.addIncidentAlert(
            this.currentZone.id,
            'DEEP_SCANNED_CANDIDATE',
            `Survivor Candidate: Zone ${this.currentZone.id}`,
            'SURVIVOR CANDIDATE',
            result.deepScanProbability,
            result.confidence,
            this.currentZone.hazardScore >= 70 ? 'HIGH' : this.currentZone.hazardScore >= 40 ? 'MODERATE' : 'LOW',
            this.currentZone.hazardType,
            `Second-pass biometric corroboration achieved (${result.confidence} confidence, ${result.deepScanEvidenceStrength}% evidence strength).`
          );
          this.addLog(
            'SURVIVOR_CANDIDATE_IDENTIFIED',
            `Survivor candidate identified at ${this.currentZone.id} (${result.deepScanProbability}%)`,
            `Multi-spectral biometric corroboration verified (${result.confidence} confidence, ${result.deepScanEvidenceStrength}% evidence)`,
            this.currentZone.id,
            result.deepScanProbability
          );
        } else {
          this.addIncidentAlert(
            this.currentZone.id,
            'UNRESOLVED_ANOMALY',
            `Unresolved Anomaly: Zone ${this.currentZone.id}`,
            'UNRESOLVED',
            result.deepScanProbability,
            result.confidence,
            this.currentZone.hazardScore >= 70 ? 'HIGH' : this.currentZone.hazardScore >= 40 ? 'MODERATE' : 'LOW',
            this.currentZone.hazardType,
            `Secondary dwell analysis inconclusive. Probability shifted from ${result.initialProbability}% to ${result.deepScanProbability}%.`
          );
          this.addLog(
            'UNRESOLVED_ANOMALY',
            `Unresolved anomaly at ${this.currentZone.id} (${result.deepScanProbability}%)`,
            `Secondary dwell analysis inconclusive. Probability shifted to ${result.deepScanProbability}%.`,
            this.currentZone.id,
            result.deepScanProbability
          );
        }

        this.isDeepScanning = false;
        this.state = 'SEARCHING';

        const newRow = Math.round(this.kinematics.y);
        const newCol = Math.round(this.kinematics.x);
        this.currentDecision = selectNextBestSearchZone(this.grid, newRow, newCol, this.mode);
      } else {
        if (!this.targetZone) {
          this.acquireNextWaypoint();
        }
        if (this.targetZone) {
          this.stepTowardTarget(dt);
        }
      }

      this.isPaused = wasPaused;
      if (wasPaused) {
        this.state = prevState === 'DEEP_SCAN' ? 'PAUSED' : prevState;
        this.kinematics.isMoving = false;
      }
      this.notify();
    }
  }

  private acquireNextWaypoint() {
    const curRow = Math.round(this.kinematics.y);
    const curCol = Math.round(this.kinematics.x);

    // AI Adaptive Priority Navigation: select highest-priority reachable unvisited candidate
    const decision = selectNextBestSearchZone(this.grid, curRow, curCol, this.mode);

    if (!decision) {
      // All accessible candidate zones searched!
      this.state = 'COMPLETE';
      this.isPaused = true;
      this.kinematics.isMoving = false;
      this.currentDecision = null;
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
      this.addLog(
        'MISSION_COMPLETED',
        'Mission completed: All reachable sectors searched across disaster grid.',
        `Total distance: ${this.metrics.totalDistanceMeters}m | Coverage: ${this.metrics.coveragePercentage}%`,
        this.currentZone?.id
      );
      return;
    }

    // Set decision state
    this.currentDecision = decision;
    this.targetZone = decision.targetZone;
    this.kinematics.targetRow = decision.targetZone.row;
    this.kinematics.targetCol = decision.targetZone.col;
    this.kinematics.isMoving = true;

    // Update rover heading towards target
    const dx = decision.targetZone.col - this.kinematics.x;
    const dy = decision.targetZone.row - this.kinematics.y;
    this.kinematics.headingRad = Math.atan2(dy, dx);
  }

  private stepTowardTarget(dt: number) {
    if (!this.targetZone) return;

    const tx = this.targetZone.col;
    const ty = this.targetZone.row;
    const curX = this.kinematics.x;
    const curY = this.kinematics.y;

    const dx = tx - curX;
    const dy = ty - curY;
    const dist = Math.hypot(dx, dy);

    // Rover speed: 1 grid unit per second base
    const stepSize = 1.0 * dt;

    if (dist <= stepSize) {
      // Arrived at target zone: add remaining distance to target
      this.distanceTraversedMeters += dist * 5;
      this.metrics.totalDistanceMeters = Math.round(this.distanceTraversedMeters);

      this.kinematics.x = tx;
      this.kinematics.y = ty;
      this.kinematics.currentZoneId = this.targetZone.id;
      this.kinematics.pathTrail.push({ x: tx, y: ty });

      this.currentZone = this.targetZone;
      this.currentZone.searchStatus = 'SEARCHED_CLEAR';
      this.targetZone = null;
      this.pathIndex++;

      // Update raw sensor telemetry for current physical location
      this.activeSensors = generateZoneSensors(this.mode, this.currentZone);
      this.currentZone.sensorData = this.activeSensors;

      // Phase 2A: Deterministic in-situ sensor fusion & survivor assessment calculation
      const assessment = calculateSurvivorAssessment(this.activeSensors, this.mode, this.currentZone.id);
      this.currentAssessment = assessment;
      this.currentZone.survivorAssessment = assessment;
      this.currentZone.estimatedProbability = assessment.survivorProbability;

      // Maintain assessed zones history
      const existingIdx = this.assessedZonesHistory.findIndex(a => a.zoneId === assessment.zoneId);
      if (existingIdx >= 0) {
        this.assessedZonesHistory[existingIdx] = assessment;
      } else {
        this.assessedZonesHistory.push(assessment);
      }

      soundEffects.playScanChirp();
      this.addLog(
        'ZONE_ENTERED',
        `Entered sector ${this.currentZone.id}`,
        `Sampled 8-sensor telemetry: Survivor Prob ${assessment.survivorProbability}% (${assessment.confidence} confidence)`,
        this.currentZone.id,
        assessment.survivorProbability,
        this.currentZone.hazardScore,
        this.currentZone.hazardType
      );

      // Check for significant sensor anomalies
      const thermalTemp = this.activeSensors.thermal.temperatureC;
      const co2Delta = this.activeSensors.co2.deltaPpm;
      const audioScore = this.activeSensors.audio.anomalyScore;
      const isThermalAnomaly = thermalTemp > 32 || this.activeSensors.thermal.anomalyScore > 60;
      const isCo2Anomaly = Math.abs(co2Delta) > 100 || this.activeSensors.co2.elevated;
      const isAudioAnomaly = audioScore > 50 || this.activeSensors.audio.soundType !== 'SILENT';
      if (isThermalAnomaly || isCo2Anomaly || isAudioAnomaly) {
        const anomalyDesc = isThermalAnomaly
          ? `Thermal hotspot signature ${thermalTemp.toFixed(1)}°C`
          : isCo2Anomaly
          ? `Elevated CO2 delta +${Math.round(co2Delta)} ppm`
          : `Acoustic detection (${this.activeSensors.audio.soundType})`;
        this.addLog(
          'SENSOR_ANOMALY',
          `Sensor anomaly detected at ${this.currentZone.id}`,
          anomalyDesc,
          this.currentZone.id,
          assessment.survivorProbability
        );
      }

      // Phase 3A/3C: Alert & log for high hazard sectors
      if (this.currentZone.hazardScore >= 70) {
        this.addIncidentAlert(
          this.currentZone.id,
          'HIGH_HAZARD_SECTOR',
          `Hazard Warning: Zone ${this.currentZone.id}`,
          'HIGH HAZARD',
          undefined,
          undefined,
          'HIGH',
          this.currentZone.hazardType,
          `High structural/environmental hazard detected (${this.currentZone.hazardType.toUpperCase()} - severity index ${this.currentZone.hazardScore}). Caution required.`
        );
        this.addLog(
          'HIGH_HAZARD',
          `High hazard detected at ${this.currentZone.id} (${this.currentZone.hazardType.toUpperCase()})`,
          `Hazard severity index: ${this.currentZone.hazardScore}/100`,
          this.currentZone.id,
          undefined,
          this.currentZone.hazardScore,
          this.currentZone.hazardType
        );
      }

      // Phase 3A/3C: Alert & log for initial high-probability survivor zones
      if (assessment.survivorProbability >= 70) {
        this.addIncidentAlert(
          this.currentZone.id,
          'HIGH_PROBABILITY_SURVIVOR',
          `Promising Target: Zone ${this.currentZone.id}`,
          'SURVIVOR CANDIDATE',
          assessment.survivorProbability,
          assessment.confidence,
          this.currentZone.hazardScore >= 70 ? 'HIGH' : this.currentZone.hazardScore >= 40 ? 'MODERATE' : 'LOW',
          this.currentZone.hazardType,
          `Initial sensor fusion telemetry indicates strong survivor indicators (${assessment.survivorProbability}%, ${assessment.confidence} confidence).`
        );
        this.addLog(
          'HIGH_PROBABILITY_ZONE',
          `High survivor probability at sector ${this.currentZone.id} (${assessment.survivorProbability}%)`,
          `Initial sensor fusion detected prospective candidate indicators (${assessment.confidence} confidence)`,
          this.currentZone.id,
          assessment.survivorProbability
        );
      }

      this.updateCoverageMetrics();

      // Phase 2C: Deep Scan trigger evaluation upon arrival
      const canDeepScan = shouldTriggerDeepScan(
        assessment,
        this.currentZone.isAccessible,
        this.currentZone.deepScanPasses || 0
      );

      if (canDeepScan) {
        this.isDeepScanning = true;
        this.state = 'DEEP_SCAN';
        this.deepScanTicksRemaining = 15; // 15 ticks dwell (~0.75s dwell at 20Hz)
        this.kinematics.isMoving = false;
        this.addLog(
          'DEEP_SCAN_STARTED',
          `Deep Scan initiated at ${this.currentZone.id}`,
          `Trigger condition met: initial probability ${assessment.survivorProbability}%, evidence strength ${assessment.evidenceStrength}%`,
          this.currentZone.id,
          assessment.survivorProbability
        );
      } else {
        // Pre-evaluate next priority candidate from new position
        const newRow = Math.round(this.kinematics.y);
        const newCol = Math.round(this.kinematics.x);
        this.currentDecision = selectNextBestSearchZone(this.grid, newRow, newCol, this.mode);
      }
    } else {
      // Smooth movement interpolation
      const moveRatio = stepSize / dist;
      const moveX = dx * moveRatio;
      const moveY = dy * moveRatio;
      const actualMoved = Math.hypot(moveX, moveY);

      this.distanceTraversedMeters += actualMoved * 5;
      this.metrics.totalDistanceMeters = Math.round(this.distanceTraversedMeters);

      this.kinematics.x += moveX;
      this.kinematics.y += moveY;
      this.kinematics.headingRad = Math.atan2(dy, dx);

      // Interpolate path trail smoothly
      const lastPt = this.kinematics.pathTrail[this.kinematics.pathTrail.length - 1];
      if (!lastPt || Math.hypot(this.kinematics.x - lastPt.x, this.kinematics.y - lastPt.y) > 0.35) {
        this.kinematics.pathTrail.push({ x: this.kinematics.x, y: this.kinematics.y });
      }
    }
  }

  private updateCoverageMetrics() {
    let visited = 0;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (this.grid[r][c].searchStatus !== 'UNSEARCHED') {
          visited++;
        }
      }
    }

    this.metrics.zonesSearched = visited;
    this.metrics.visitedZones = visited;
    this.metrics.unvisitedZones = Math.max(0, 36 - visited);
    this.metrics.coveragePercentage = Math.min(100, Math.round((visited / 36) * 100));
  }

  public inspectZone(zoneId: string): Zone | null {
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[r].length; c++) {
        if (this.grid[r][c].id === zoneId) {
          return this.grid[r][c];
        }
      }
    }
    return null;
  }
}

// Global Singleton Engine
export const roverEngine = new RoverSimulationEngine();
