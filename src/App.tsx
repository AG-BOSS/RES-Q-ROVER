// RES-Q ROVER — Golden Hour Rescue Operations Board.
// Field incident board + rescue cartography: the sector map is the hero,
// the right rail is the operator briefing, the bottom deck is triage tags,
// alerts and the radio log.

import React, { useState, useEffect, useRef } from 'react';
import { roverEngine, SimulationSnapshot } from './simulation/roverEngine';
import { soundEffects } from './simulation/soundEffects';
import { DisasterMode, SurvivorAlertData, Zone } from './types/simulation';

import { TopHeader } from './components/command/TopHeader';
import { SimulationControls } from './components/command/SimulationControls';
import { TacticalGridMap } from './components/tactical/TacticalGridMap';
import { RoverStatusCard } from './components/monitoring/RoverStatusCard';
import { SensorTelemetryPanel } from './components/telemetry/SensorTelemetryPanel';
import { SurvivorAssessmentCard } from './components/telemetry/SurvivorAssessmentCard';
import { NextPriorityCard } from './components/telemetry/NextPriorityCard';
import { DeepScanCard } from './components/monitoring/DeepScanCard';
import { ZoneIntelligenceCard } from './components/monitoring/ZoneIntelligenceCard';
import { CoverageStatsCard } from './components/monitoring/CoverageStatsCard';
import { MissionSummaryCard } from './components/monitoring/MissionSummaryCard';
import { RescuePriorityPanel } from './components/monitoring/RescuePriorityPanel';
import { IncidentAlertsPanel } from './components/monitoring/IncidentAlertsPanel';
import { MissionTimeline } from './components/monitoring/MissionTimeline';
import { AboutProjectModal } from './components/modals/AboutProjectModal';
import { MissionSummaryModal } from './components/modals/MissionSummaryModal';
import { SurvivorAlertModal } from './components/modals/SurvivorAlertModal';
import { AlertTriangle, X } from 'lucide-react';

type MobileTab = 'map' | 'rover' | 'sensors' | 'alerts';

export function App() {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => roverEngine.getSnapshot());
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(soundEffects.getMuted());
  const [mobileTab, setMobileTab] = useState<MobileTab>('map');
  const [showBrief, setShowBrief] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [pendingMode, setPendingMode] = useState<DisasterMode | null>(null);
  const [candidateAlert, setCandidateAlert] = useState<SurvivorAlertData | null>(null);
  // Bumping this remounts the filterable panels so Reset clears their filters.
  const [resetKey, setResetKey] = useState(0);
  const seenCandidateAlerts = useRef<Set<string>>(new Set());
  const prevState = useRef(snapshot.state);

  useEffect(() => {
    const unsubscribe = roverEngine.subscribe(setSnapshot);
    return () => unsubscribe();
  }, []);

  // Field-report modal once, when a mission completes.
  useEffect(() => {
    if (snapshot.state === 'COMPLETE' && prevState.current !== 'COMPLETE') {
      setShowSummary(true);
    }
    prevState.current = snapshot.state;
  }, [snapshot.state]);

  // Survivor-candidate triage alert, once per candidate sector.
  useEffect(() => {
    if (candidateAlert) return;
    const fresh = snapshot.tacticalAlerts.find(
      a => a.type === 'DEEP_SCANNED_CANDIDATE' && !seenCandidateAlerts.current.has(a.id)
    );
    if (!fresh) return;
    const zone = snapshot.grid.flat().find(z => z.id === fresh.zoneId);
    if (!zone) return;
    const assessment = zone.survivorAssessment;
    const evidence = assessment
      ? Object.entries(assessment.explanation)
          .filter(([, v]) => v === 'positive' || v === 'moderate')
          .map(([k, v]) => `${k === 'co2Delta' ? 'CO₂ delta' : k}: ${v} evidence`)
      : [];
    setCandidateAlert({
      alertId: fresh.id,
      survivorId: `CAND-${zone.id}`,
      zoneId: zone.id,
      zoneCoordinates: { row: zone.row, col: zone.col },
      estimatedProbability: fresh.finalProbability ?? zone.finalProbability ?? 0,
      evidenceBreakdown:
        evidence.length > 0 ? evidence : ['Multi-sensor evidence corroborated on Deep Scan'],
      hazardLevel: zone.hazardScore >= 70 ? 'HIGH' : zone.hazardScore >= 40 ? 'MEDIUM' : 'LOW',
      recommendedAction:
        'Mark this sector for priority human verification. The rover keeps searching; ' +
        'this is a simulated candidate, not confirmed life signs.',
      timestamp: Date.now(),
      acknowledged: false,
      triagePriority: (fresh.finalProbability ?? 0) >= 85 ? 'IMMEDIATE' : 'URGENT',
    });
  }, [snapshot.tacticalAlerts, snapshot.grid, candidateAlert]);

  const missionInProgress =
    snapshot.missionElapsedSeconds > 0 && snapshot.state !== 'COMPLETE';

  const applyMode = (mode: DisasterMode) => {
    roverEngine.setDisasterMode(mode);
    setSelectedZoneId(null);
    setPendingMode(null);
    setShowSummary(false);
    setCandidateAlert(null);
    seenCandidateAlerts.current.clear();
    setResetKey(k => k + 1);
  };

  const handleModeChange = (mode: DisasterMode) => {
    if (mode === snapshot.mode) return;
    if (missionInProgress) {
      setPendingMode(mode);
    } else {
      applyMode(mode);
    }
  };

  const handleReset = () => {
    setSelectedZoneId(null);
    setShowSummary(false);
    setCandidateAlert(null);
    seenCandidateAlerts.current.clear();
    roverEngine.resetSimulation();
    setResetKey(k => k + 1);
  };

  const handleToggleAudio = () => {
    setIsAudioMuted(soundEffects.toggleMute());
  };

  const selectZone = (zone: Zone) => setSelectedZoneId(zone.id);
  const selectZoneById = (zoneId: string) => setSelectedZoneId(zoneId);

  // Inspect: always derive the selected sector fresh from the live grid.
  const selectedZone = selectedZoneId
    ? (snapshot.grid.flat().find(z => z.id === selectedZoneId) ?? null)
    : null;
  const selectedSearched = Boolean(selectedZone && selectedZone.searchStatus !== 'UNSEARCHED');
  const inspectZoneId = selectedZone?.id ?? snapshot.currentZone?.id ?? 'A1';

  const tabClass = (tab: MobileTab) =>
    `flex-1 px-2 py-2 font-display text-lg font-bold uppercase tracking-wider transition-colors ${
      mobileTab === tab ? 'bg-rescue-orange text-black' : 'bg-command-surface text-gray-300'
    }`;

  return (
    <div
      data-mode={snapshot.mode}
      className="flex min-h-screen flex-col bg-command-bg font-sans text-paper"
    >
      {/* Sticky mission strip */}
      <div className="sticky top-0 z-40">
        <TopHeader
          mode={snapshot.mode}
          state={snapshot.state}
          batteryPct={snapshot.kinematics.batteryPct}
          signalPct={snapshot.kinematics.signalStrengthPct}
          onModeChange={handleModeChange}
          isAudioMuted={isAudioMuted}
          onToggleAudio={handleToggleAudio}
          onAbout={() => setShowAbout(true)}
        />
        <SimulationControls
          state={snapshot.state}
          isPaused={snapshot.isPaused}
          simulationSpeed={snapshot.simulationSpeed}
          elapsedSeconds={snapshot.missionElapsedSeconds}
          onStart={() => roverEngine.start()}
          onPause={() => roverEngine.pause()}
          onStep={() => roverEngine.stepOnce()}
          onReset={handleReset}
          onSpeedChange={sp => roverEngine.setSimulationSpeed(sp)}
        />
      </div>

      {/* Mode-switch warning: progress would be discarded */}
      {pendingMode && (
        <div
          role="alertdialog"
          aria-label="Switch scenario and discard mission progress?"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-rescue-yellow bg-[#2b2108] px-4 py-2.5 text-[14px] text-paper"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rescue-yellow" aria-hidden="true" />
            Switching to <strong>{pendingMode}</strong> will discard the current mission
            progress.
          </span>
          <span className="flex gap-2">
            <button
              onClick={() => applyMode(pendingMode)}
              className="bg-rescue-yellow px-3 py-1 font-display text-base font-bold uppercase tracking-wider text-black hover:bg-paper"
            >
              Switch &amp; discard
            </button>
            <button
              onClick={() => setPendingMode(null)}
              className="border border-command-borderHighlight px-3 py-1 font-display text-base font-semibold uppercase tracking-wider text-paper hover:border-paper"
            >
              Keep mission
            </button>
          </span>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-[1750px] flex-1 flex-col gap-3 p-3 sm:p-3.5">
        {/* Mission brief */}
        {showBrief && (
          <section
            aria-label="Mission brief"
            className="ops-panel flex flex-wrap items-start gap-x-6 gap-y-2 px-4 py-3"
          >
            <div className="min-w-[240px] flex-1">
              <h2 className="text-xl font-bold uppercase leading-none text-paper">
                Mission brief
              </h2>
              <p className="mt-1 max-w-3xl text-[14px] leading-snug text-gray-200">
                A rescue rover searches a 6×6 disaster grid sector by sector. It fuses thermal,
                acoustic, LiDAR, CO₂ and camera evidence, ranks where to search next, and
                Deep-Scans promising sectors before tagging them for human rescuers.
              </p>
            </div>
            <ol className="flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-gray-200">
              <li><strong className="font-display text-base uppercase text-rescue-orange">1 ·</strong> Pick earthquake or flood</li>
              <li><strong className="font-display text-base uppercase text-rescue-orange">2 ·</strong> Start the mission</li>
              <li><strong className="font-display text-base uppercase text-rescue-orange">3 ·</strong> Click any sector to inspect it</li>
            </ol>
            <p className="w-full text-[12.5px] text-gray-300">
              Simulated proof-of-concept — sensor data and survivor probabilities are simulated,
              not real survivor confirmation.
            </p>
            <button
              onClick={() => setShowBrief(false)}
              aria-label="Dismiss mission brief"
              className="absolute right-2 top-2 p-1 text-gray-300 transition-colors hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>
          </section>
        )}

        {/* Mobile tabs */}
        <nav aria-label="Board sections" className="flex border border-command-border lg:hidden">
          <button className={tabClass('map')} aria-pressed={mobileTab === 'map'} onClick={() => setMobileTab('map')}>
            Map
          </button>
          <button className={tabClass('rover')} aria-pressed={mobileTab === 'rover'} onClick={() => setMobileTab('rover')}>
            Rover
          </button>
          <button className={tabClass('sensors')} aria-pressed={mobileTab === 'sensors'} onClick={() => setMobileTab('sensors')}>
            Sensors
          </button>
          <button className={tabClass('alerts')} aria-pressed={mobileTab === 'alerts'} onClick={() => setMobileTab('alerts')}>
            Alerts
          </button>
        </nav>

        {/* Map (hero) + operator briefing rail */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          <div className={`${mobileTab === 'map' ? 'block' : 'hidden'} lg:block xl:sticky xl:top-40 xl:col-span-8 xl:self-start`}>
            <TacticalGridMap
              key={`map-${resetKey}`}
              grid={snapshot.grid}
              mode={snapshot.mode}
              roverKinematics={snapshot.kinematics}
              roverState={snapshot.state}
              targetZone={snapshot.targetZone}
              route={snapshot.route}
              onSelectZone={selectZone}
              selectedZoneId={selectedZoneId ?? undefined}
            />
          </div>

          <div className="flex flex-col gap-3 xl:col-span-4">
            <div
              className={`${mobileTab === 'rover' ? 'flex' : 'hidden'} flex-col gap-3 lg:flex`}
            >
              <RoverStatusCard
                state={snapshot.state}
                kinematics={snapshot.kinematics}
                currentZone={snapshot.currentZone}
                metrics={snapshot.metrics}
                mode={snapshot.mode}
                elapsedSeconds={snapshot.missionElapsedSeconds}
              />
              <NextPriorityCard decision={snapshot.currentDecision} state={snapshot.state} />
              <DeepScanCard
                deepScan={selectedZone ? (selectedZone.deepScanResult ?? null) : snapshot.currentDeepScan}
                isScanning={snapshot.isDeepScanning}
                activeZoneId={snapshot.currentZone?.id}
                selectedZoneId={selectedZoneId ?? undefined}
              />
              <SurvivorAssessmentCard
                assessment={
                  selectedZone
                    ? (selectedZone.survivorAssessment ?? null)
                    : snapshot.currentAssessment
                }
                assessedHistory={snapshot.assessedZonesHistory}
                currentZoneId={inspectZoneId}
              />
            </div>

            <div className={`${mobileTab === 'sensors' ? 'block' : 'hidden'} lg:block`}>
              <SensorTelemetryPanel
                sensors={
                  selectedZone
                    ? selectedSearched
                      ? (selectedZone.sensorData ?? null)
                      : null
                    : snapshot.activeSensors
                }
                mode={snapshot.mode}
                zoneId={inspectZoneId}
                notSearched={Boolean(selectedZone && !selectedSearched)}
              />
            </div>
          </div>
        </div>

        {/* Field summary deck */}
        <div
          className={`${mobileTab === 'rover' ? 'grid' : 'hidden'} grid-cols-1 gap-3 lg:grid xl:grid-cols-12`}
        >
          <div className="xl:col-span-6">
            <MissionSummaryCard
              state={snapshot.state}
              mode={snapshot.mode}
              metrics={snapshot.metrics}
              grid={snapshot.grid}
              elapsedSeconds={snapshot.missionElapsedSeconds}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:col-span-6">
            <ZoneIntelligenceCard grid={snapshot.grid} />
            <CoverageStatsCard metrics={snapshot.metrics} state={snapshot.state} />
          </div>
        </div>

        {/* Triage tags + alerts + radio log */}
        <div
          className={`${mobileTab === 'alerts' ? 'grid' : 'hidden'} grid-cols-1 gap-3 lg:grid md:grid-cols-3`}
        >
          <RescuePriorityPanel
            key={`priority-${resetKey}`}
            grid={snapshot.grid}
            roverKinematics={snapshot.kinematics}
            selectedZoneId={selectedZoneId ?? undefined}
            onSelectZone={selectZone}
            state={snapshot.state}
          />
          <IncidentAlertsPanel
            key={`alerts-${resetKey}`}
            alerts={snapshot.tacticalAlerts}
            onSelectZone={selectZoneById}
            state={snapshot.state}
          />
          <MissionTimeline
            key={`timeline-${resetKey}`}
            logs={snapshot.missionLogs}
            onSelectZone={selectZoneById}
          />
        </div>
      </main>

      <footer className="border-t border-command-border bg-command-surface px-4 py-3 text-[13px] text-gray-300">
        <div className="mx-auto flex max-w-[1750px] flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <p>
            RES-Q ROVER is a simulated proof-of-concept. Probabilities are algorithmic estimates
            for triage planning — never real survivor confirmation. Human rescuers verify every
            candidate sector.
          </p>
          <a
            href="https://github.com/AG-BOSS/RES-Q-ROVER"
            target="_blank"
            rel="noreferrer"
            className="font-display text-base font-semibold uppercase tracking-wider text-rescue-orange underline-offset-4 hover:underline"
          >
            GitHub repository
          </a>
        </div>
      </footer>

      {showAbout && <AboutProjectModal onClose={() => setShowAbout(false)} />}
      {showSummary && snapshot.state === 'COMPLETE' && (
        <MissionSummaryModal
          metrics={snapshot.metrics}
          mode={snapshot.mode}
          onClose={() => setShowSummary(false)}
          onReset={handleReset}
        />
      )}
      <SurvivorAlertModal
        alert={candidateAlert}
        onAcknowledge={() => {
          if (candidateAlert) seenCandidateAlerts.current.add(candidateAlert.alertId);
          setCandidateAlert(null);
        }}
      />
    </div>
  );
}
export default App;
