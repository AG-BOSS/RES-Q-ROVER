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
  route: Array<{ row: number; col: number }>;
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
  private route: Array<{ row: number; col: number }> = [];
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
      route: [...this.route],
    };
  }

  public setDisasterMode(newMode: DisasterMode) {
    if (newMode === this.mode) return;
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
      relativeSeconds: Math.floor(this.missionElapsedSeconds),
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
      relativeSeconds: Math.floor(this.missionElapsedSeconds),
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
    const wasRunning = this.state === 'SEARCHING' || this.state === 'DEEP_SCAN';
    this.isPaused = true;
    if (wasRunning) {
      this.state = 'PAUSED';
    }
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.kinematics.isMoving = false;
    if (wasRunning) this.addLog(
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
    this.route = [];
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
    this.updateCoverageMetrics();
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
    this.metrics.missionDurationSec = Math.floor(this.missionElapsedSeconds);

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
        this.completeDeepScan();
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
   * Single-step execution for paused inspection. No-op when idle/complete:
   * the operator must start (or resume) the mission first.
   */
  public stepOnce() {
    if (this.state !== 'PAUSED') return;

    const dt = 0.05;
    this.missionElapsedSeconds += dt;
    this.metrics.missionDurationSec = Math.floor(this.missionElapsedSeconds);

    if (this.isDeepScanning && this.currentZone && this.currentAssessment) {
      this.deepScanTicksRemaining = 0;
      this.completeDeepScan();
    } else {
      if (!this.targetZone) {
        this.acquireNextWaypoint();
      }
      if (this.targetZone) {
        this.stepTowardTarget(dt);
      }
    }

    // Stay paused after the step unless the mission just completed.
    this.isPaused = true;
    if ((this.state as RoverState) !== 'COMPLETE') {
      this.state = 'PAUSED';
    }
    this.kinematics.isMoving = false;
    this.notify();
  }

  /**
   * Finish an in-progress Deep Scan dwell: second-pass re-sampling,
   * classification, alerts/logs, and immediate counter updates.
   */
  private completeDeepScan() {
    if (!this.currentZone || !this.currentAssessment) return;
    const zone = this.currentZone;
    const { updatedSensors, result } = executeDeepScan(
      zone,
      this.activeSensors,
      this.currentAssessment,
      this.mode
    );

    this.activeSensors = updatedSensors;
    zone.sensorData = updatedSensors;

    const newAssessment = calculateSurvivorAssessment(updatedSensors, this.mode, zone.id);
    this.currentAssessment = newAssessment;
    zone.survivorAssessment = newAssessment;
    zone.estimatedProbability = newAssessment.survivorProbability;
    zone.deepScanPasses = 1;
    zone.deepScanResult = result;
    zone.finalProbability = result.deepScanProbability;
    zone.finalStatus = result.status;
    zone.searchStatus =
      result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
        ? 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE'
        : 'UNRESOLVED';
    this.currentDeepScan = result;

    const histIdx = this.assessedZonesHistory.findIndex(a => a.zoneId === newAssessment.zoneId);
    if (histIdx >= 0) {
      this.assessedZonesHistory[histIdx] = newAssessment;
    }

    soundEffects.playScanChirp();

    const hazardSeverity =
      zone.hazardScore >= 70 ? 'HIGH' : zone.hazardScore >= 40 ? 'MODERATE' : 'LOW';
    if (result.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE') {
      this.addIncidentAlert(
        zone.id,
        'DEEP_SCANNED_CANDIDATE',
        `Survivor Candidate: Zone ${zone.id}`,
        'SURVIVOR CANDIDATE',
        result.deepScanProbability,
        result.confidence,
        hazardSeverity,
        zone.hazardType,
        `Second-pass corroboration achieved (${result.confidence} confidence, ${result.deepScanEvidenceStrength}% evidence strength).`
      );
      this.addLog(
        'SURVIVOR_CANDIDATE_IDENTIFIED',
        `Survivor candidate identified at ${zone.id} (${result.deepScanProbability}%)`,
        `Multi-sensor corroboration verified (${result.confidence} confidence, ${result.deepScanEvidenceStrength}% evidence)`,
        zone.id,
        result.deepScanProbability
      );
      if (this.metrics.timeToFirstSurvivorSec === null) {
        this.metrics.timeToFirstSurvivorSec = Math.floor(this.missionElapsedSeconds);
      }
    } else {
      this.addIncidentAlert(
        zone.id,
        'UNRESOLVED_ANOMALY',
        `Unresolved Anomaly: Zone ${zone.id}`,
        'UNRESOLVED',
        result.deepScanProbability,
        result.confidence,
        hazardSeverity,
        zone.hazardType,
        `Secondary dwell analysis inconclusive. Probability shifted from ${result.initialProbability}% to ${result.deepScanProbability}%.`
      );
      this.addLog(
        'UNRESOLVED_ANOMALY',
        `Unresolved anomaly at ${zone.id} (${result.deepScanProbability}%)`,
        `Secondary dwell analysis inconclusive. Probability shifted to ${result.deepScanProbability}%.`,
        zone.id,
        result.deepScanProbability
      );
    }

    this.isDeepScanning = false;
    this.state = 'SEARCHING';
    // Counters (candidates / deep scans / unresolved) update immediately.
    this.updateCoverageMetrics();

    const newRow = Math.round(this.kinematics.y);
    const newCol = Math.round(this.kinematics.x);
    this.currentDecision = selectNextBestSearchZone(this.grid, newRow, newCol, this.mode);
  }

  /**
   * Breadth-first route from the rover's sector to a target sector,
   * stepping only into adjacent accessible sectors (never through blocked
   * sectors). Returns the cells to enter, excluding the start cell and
   * including the target, or null when no safe route exists.
   */
  private findRoute(
    startRow: number,
    startCol: number,
    targetRow: number,
    targetCol: number
  ): Array<{ row: number; col: number }> | null {
    const key = (r: number, c: number) => r * 6 + c;
    const prev = new Map<number, number>();
    const queue: Array<{ row: number; col: number }> = [{ row: startRow, col: startCol }];
    const seen = new Set<number>([key(startRow, startCol)]);
    const dirs = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.row === targetRow && cur.col === targetCol) {
        const path: Array<{ row: number; col: number }> = [];
        let k = key(cur.row, cur.col);
        while (k !== key(startRow, startCol)) {
          path.unshift({ row: Math.floor(k / 6), col: k % 6 });
          k = prev.get(k)!;
        }
        return path;
      }
      for (const d of dirs) {
        const r = cur.row + d.row;
        const c = cur.col + d.col;
        if (r < 0 || r > 5 || c < 0 || c > 5) continue;
        if (seen.has(key(r, c))) continue;
        if (!this.grid[r][c].isAccessible) continue;
        seen.add(key(r, c));
        prev.set(key(r, c), key(cur.row, cur.col));
        queue.push({ row: r, col: c });
      }
    }
    return null;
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
      this.targetZone = null;
      this.route = [];
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
      this.updateCoverageMetrics();
      this.addLog(
        'MISSION_COMPLETED',
        'Mission completed: All reachable sectors searched across disaster grid.',
        `Total distance: ${this.metrics.totalDistanceMeters}m | Coverage: ${this.metrics.coveragePercentage}%`,
        this.currentZone?.id
      );
      return;
    }

    // Plan an adjacent-step route around blocked sectors. Target selection
    // and scoring are unchanged; only the travel path is made physical.
    const route = this.findRoute(curRow, curCol, decision.targetZone.row, decision.targetZone.col);
    if (!route || route.length === 0) {
      // No safe route to the chosen sector (does not occur in the shipped
      // scenarios, where every accessible sector is connected).
      this.state = 'COMPLETE';
      this.isPaused = true;
      this.kinematics.isMoving = false;
      this.currentDecision = null;
      this.targetZone = null;
      this.route = [];
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
      this.addLog(
        'MISSION_COMPLETED',
        `Mission ended: no safe route to sector ${decision.targetZone.id}.`,
        'Remaining sectors are cut off by blocked terrain.',
        this.currentZone?.id
      );
      return;
    }

    this.currentDecision = decision;
    this.targetZone = decision.targetZone;
    this.route = route;
    this.kinematics.targetRow = decision.targetZone.row;
    this.kinematics.targetCol = decision.targetZone.col;
    this.kinematics.isMoving = true;
    this.kinematics.headingRad = Math.atan2(route[0].row - this.kinematics.y, route[0].col - this.kinematics.x);
  }

  /**
   * Move toward the next adjacent sector on the planned route. Entering a
   * sector (en route or final target) searches it, then the next target is
   * re-evaluated adaptively from the new position.
   */
  private stepTowardTarget(dt: number) {
    if (!this.targetZone || this.route.length === 0) return;

    const waypoint = this.route[0];
    const dx = waypoint.col - this.kinematics.x;
    const dy = waypoint.row - this.kinematics.y;
    const dist = Math.hypot(dx, dy);

    // Rover speed: 1 grid unit per second base
    const stepSize = 1.0 * dt;

    if (dist <= stepSize) {
      this.distanceTraversedMeters += dist * 5;
      this.metrics.totalDistanceMeters = Math.round(this.distanceTraversedMeters);
      this.kinematics.x = waypoint.col;
      this.kinematics.y = waypoint.row;
      this.kinematics.pathTrail.push({ x: waypoint.col, y: waypoint.row });
      this.enterZone(this.grid[waypoint.row][waypoint.col]);
    } else {
      const moveRatio = stepSize / dist;
      const moveX = dx * moveRatio;
      const moveY = dy * moveRatio;
      this.distanceTraversedMeters += Math.hypot(moveX, moveY) * 5;
      this.metrics.totalDistanceMeters = Math.round(this.distanceTraversedMeters);
      this.kinematics.x += moveX;
      this.kinematics.y += moveY;
      this.kinematics.headingRad = Math.atan2(dy, dx);

      const lastPt = this.kinematics.pathTrail[this.kinematics.pathTrail.length - 1];
      if (!lastPt || Math.hypot(this.kinematics.x - lastPt.x, this.kinematics.y - lastPt.y) > 0.35) {
        this.kinematics.pathTrail.push({ x: this.kinematics.x, y: this.kinematics.y });
      }
    }
  }

  /** Search a sector the rover has physically entered. */
  private enterZone(zone: Zone) {
    this.currentZone = zone;
    this.kinematics.currentZoneId = zone.id;
    this.targetZone = null;
    this.route = [];
    this.pathIndex++;

    const alreadySearched = zone.searchStatus !== 'UNSEARCHED';
    if (!alreadySearched) {
      zone.searchStatus = 'SEARCHED_CLEAR';
    }

    // Update raw sensor telemetry for current physical location
    this.activeSensors = generateZoneSensors(this.mode, zone);
    zone.sensorData = this.activeSensors;

    // Deterministic in-situ sensor fusion & survivor assessment calculation
    const assessment = calculateSurvivorAssessment(this.activeSensors, this.mode, zone.id);
    this.currentAssessment = assessment;
    zone.survivorAssessment = assessment;
    zone.estimatedProbability = assessment.survivorProbability;

    const existingIdx = this.assessedZonesHistory.findIndex(a => a.zoneId === assessment.zoneId);
    if (existingIdx >= 0) {
      this.assessedZonesHistory[existingIdx] = assessment;
    } else {
      this.assessedZonesHistory.push(assessment);
    }

    if (alreadySearched) {
      // Passing back through a searched sector: no duplicate logs/alerts or
      // second Deep Scan; just re-evaluate the next target.
      this.currentDecision = selectNextBestSearchZone(this.grid, zone.row, zone.col, this.mode);
      return;
    }

    soundEffects.playScanChirp();
    this.addLog(
      'ZONE_ENTERED',
      `Entered sector ${zone.id}`,
      `Sampled 8-sensor telemetry: Survivor Prob ${assessment.survivorProbability}% (${assessment.confidence} confidence)`,
      zone.id,
      assessment.survivorProbability,
      zone.hazardScore,
      zone.hazardType
    );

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
        `Sensor anomaly detected at ${zone.id}`,
        anomalyDesc,
        zone.id,
        assessment.survivorProbability
      );
    }

    if (zone.hazardScore >= 70) {
      this.addIncidentAlert(
        zone.id,
        'HIGH_HAZARD_SECTOR',
        `Hazard Warning: Zone ${zone.id}`,
        'HIGH HAZARD',
        undefined,
        undefined,
        'HIGH',
        zone.hazardType,
        `High structural/environmental hazard detected (${zone.hazardType.toUpperCase()} - severity index ${zone.hazardScore}). Caution required.`
      );
      this.addLog(
        'HIGH_HAZARD',
        `High hazard detected at ${zone.id} (${zone.hazardType.toUpperCase()})`,
        `Hazard severity index: ${zone.hazardScore}/100`,
        zone.id,
        undefined,
        zone.hazardScore,
        zone.hazardType
      );
    }

    if (assessment.survivorProbability >= 70) {
      this.addIncidentAlert(
        zone.id,
        'HIGH_PROBABILITY_SURVIVOR',
        `Promising Target: Zone ${zone.id}`,
        'SURVIVOR CANDIDATE',
        assessment.survivorProbability,
        assessment.confidence,
        zone.hazardScore >= 70 ? 'HIGH' : zone.hazardScore >= 40 ? 'MODERATE' : 'LOW',
        zone.hazardType,
        `Initial sensor fusion telemetry indicates strong survivor indicators (${assessment.survivorProbability}%, ${assessment.confidence} confidence).`
      );
      this.addLog(
        'HIGH_PROBABILITY_ZONE',
        `High survivor probability at sector ${zone.id} (${assessment.survivorProbability}%)`,
        `Initial sensor fusion detected prospective candidate indicators (${assessment.confidence} confidence)`,
        zone.id,
        assessment.survivorProbability
      );
    }

    this.updateCoverageMetrics();

    // Deep Scan trigger evaluation upon arrival (thresholds unchanged)
    const canDeepScan = shouldTriggerDeepScan(
      assessment,
      zone.isAccessible,
      zone.deepScanPasses || 0
    );

    if (canDeepScan) {
      this.isDeepScanning = true;
      this.state = 'DEEP_SCAN';
      this.deepScanTicksRemaining = 15; // 15 ticks dwell (~0.75s dwell at 20Hz)
      this.kinematics.isMoving = false;
      this.addLog(
        'DEEP_SCAN_STARTED',
        `Deep Scan initiated at ${zone.id}`,
        `Trigger condition met: initial probability ${assessment.survivorProbability}%, evidence strength ${assessment.evidenceStrength}%`,
        zone.id,
        assessment.survivorProbability
      );
    } else {
      this.currentDecision = selectNextBestSearchZone(this.grid, zone.row, zone.col, this.mode);
    }
  }

  /**
   * Single source of truth for coverage and counters. Denominators are
   * accessible sectors only — blocked sectors are never "remaining".
   */
  private updateCoverageMetrics() {
    const allZones = this.grid.flat();
    const accessible = allZones.filter(z => z.isAccessible);
    const visited = accessible.filter(z => z.searchStatus !== 'UNSEARCHED').length;

    this.metrics.totalZones = accessible.length;
    this.metrics.zonesSearched = visited;
    this.metrics.visitedZones = visited;
    this.metrics.unvisitedZones = Math.max(0, accessible.length - visited);
    this.metrics.coveragePercentage =
      accessible.length > 0 ? Math.min(100, Math.round((visited / accessible.length) * 100)) : 0;

    this.metrics.deepScansExecuted = allZones.filter(z => (z.deepScanPasses || 0) > 0).length;
    this.metrics.survivorCandidates = allZones.filter(
      z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
    ).length;
    this.metrics.confirmedSurvivors = this.metrics.survivorCandidates;
    this.metrics.potentialSurvivorsFound = this.metrics.survivorCandidates;
    this.metrics.unresolvedZonesRemaining = allZones.filter(
      z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE'
    ).length;
    this.metrics.falseAlarmsRejected = this.metrics.unresolvedZonesRemaining;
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
