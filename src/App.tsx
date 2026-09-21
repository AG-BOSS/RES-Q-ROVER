// RES-Q ROVER – Tactical Command Center (Phase 1: Core Dashboard & Virtual Rover Simulation)

import React, { useState, useEffect } from 'react';
import { roverEngine, SimulationSnapshot } from './simulation/roverEngine';
import { soundEffects } from './simulation/soundEffects';
import { DisasterMode, Zone } from './types/simulation';

// Command Center Components (Phase 1)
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

export function App() {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => roverEngine.getSnapshot());
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(soundEffects.getMuted());

  // Subscribe to central simulation engine updates
  useEffect(() => {
    const unsubscribe = roverEngine.subscribe(newSnapshot => {
      setSnapshot(newSnapshot);
    });
    return () => unsubscribe();
  }, []);

  const handleModeToggle = (mode: DisasterMode) => {
    roverEngine.setDisasterMode(mode);
    setSelectedZone(null);
  };

  const handleToggleAudio = () => {
    const newMuteState = soundEffects.toggleMute();
    setIsAudioMuted(newMuteState);
  };

  const handleZoneSelect = (zone: Zone) => {
    setSelectedZone(zone);
  };

  return (
    <div className="min-h-screen bg-[#06090f] text-gray-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* 1. Top Header: Title, Disaster Mode Selector, Rover Status, Telemetry Signals */}
      <TopHeader
        mode={snapshot.mode}
        state={snapshot.state}
        batteryPct={snapshot.kinematics.batteryPct}
        signalPct={snapshot.kinematics.signalStrengthPct}
        onModeChange={handleModeToggle}
        isAudioMuted={isAudioMuted}
        onToggleAudio={handleToggleAudio}
      />

      {/* Main Command Workspace */}
      <main className="flex-1 p-3.5 flex flex-col space-y-3 max-w-[1750px] mx-auto w-full">
        {/* 2. Simulation Controls: Start, Pause, Step, Reset, Speeds (0.5x, 1x, 2x, 4x), Elapsed Timer */}
        <SimulationControls
          isPaused={snapshot.isPaused}
          simulationSpeed={snapshot.simulationSpeed}
          elapsedSeconds={snapshot.missionElapsedSeconds}
          onStart={() => roverEngine.start()}
          onPause={() => roverEngine.pause()}
          onStep={() => roverEngine.stepOnce()}
          onReset={() => {
            setSelectedZone(null);
            roverEngine.resetSimulation();
          }}
          onSpeedChange={sp => roverEngine.setSimulationSpeed(sp)}
        />

        {/* 3. Primary Operational Grid: 6x6 Tactical Map (7 cols) + Status & 8-Sensor Telemetry (5 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
          {/* LEFT: 6x6 Tactical Disaster Map */}
          <div className="xl:col-span-7 flex flex-col min-h-[540px] h-full">
            <TacticalGridMap
              grid={snapshot.grid}
              mode={snapshot.mode}
              roverKinematics={snapshot.kinematics}
              roverState={snapshot.state}
              targetZone={snapshot.targetZone}
              onSelectZone={handleZoneSelect}
              selectedZoneId={selectedZone?.id}
            />
          </div>

          {/* RIGHT: Rover Status, AI Search Decision, Survivor Assessment & Raw Telemetry Panel */}
          <div className="xl:col-span-5 flex flex-col space-y-3">
            {/* Rover Status, Coordinates, Heading & Distance Panel */}
            <RoverStatusCard
              state={snapshot.state}
              kinematics={snapshot.kinematics}
              currentZone={snapshot.currentZone}
              metrics={snapshot.metrics}
              mode={snapshot.mode}
            />

            {/* AI Search Decision & Autonomous Navigation Target (Phase 2B) */}
            <NextPriorityCard
              decision={snapshot.currentDecision}
            />

            {/* AI Deep Scan & Survivor Confirmation (Phase 2C) */}
            <DeepScanCard
              deepScan={selectedZone ? selectedZone.deepScanResult || null : snapshot.currentDeepScan}
              isScanning={snapshot.isDeepScanning}
              activeZoneId={snapshot.currentZone?.id}
              selectedZoneId={selectedZone?.id}
            />

            {/* AI Survivor Assessment & Explainable Fusion (Phase 2A) */}
            <SurvivorAssessmentCard
              assessment={selectedZone?.survivorAssessment || snapshot.currentAssessment}
              assessedHistory={snapshot.assessedZonesHistory}
              currentZoneId={selectedZone?.id || snapshot.currentZone?.id}
            />

            {/* 8-Sensor Raw Telemetry Panel */}
            <SensorTelemetryPanel
              sensors={snapshot.activeSensors}
              mode={snapshot.mode}
            />
          </div>
        </div>

        {/* 4. Operational Deck: Mission Summary & Sector Intelligence */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
          {/* Mission Summary Card (Phase 3D) */}
          <div className="xl:col-span-6 flex flex-col">
            <MissionSummaryCard
              state={snapshot.state}
              mode={snapshot.mode}
              metrics={snapshot.metrics}
              grid={snapshot.grid}
              elapsedSeconds={snapshot.missionElapsedSeconds}
            />
          </div>

          {/* Sector Intelligence & Search Coverage Stats */}
          <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ZoneIntelligenceCard grid={snapshot.grid} />
            <CoverageStatsCard metrics={snapshot.metrics} />
          </div>
        </div>

        {/* 5. Operational Deck: Rescue Priority + Incident Alerts + Event Log */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Rescue Priority Operator Inspection Panel (Phase 3B) */}
          <div className="flex flex-col">
            <RescuePriorityPanel
              grid={snapshot.grid}
              roverKinematics={snapshot.kinematics}
              selectedZoneId={selectedZone?.id}
              onSelectZone={(zone) => setSelectedZone(zone)}
            />
          </div>

          {/* Tactical Rescue & Candidate Alerts Panel (Phase 3A) */}
          <div className="flex flex-col">
            <IncidentAlertsPanel
              alerts={snapshot.tacticalAlerts}
              onSelectZone={(zoneId) => {
                const z = snapshot.grid.flat().find(x => x.id === zoneId);
                if (z) setSelectedZone(z);
              }}
            />
          </div>

          {/* Real-time Chronological Event Timeline (Phase 3C) */}
          <div className="flex flex-col">
            <MissionTimeline
              logs={snapshot.missionLogs}
              onSelectZone={(zoneId) => {
                const z = snapshot.grid.flat().find(x => x.id === zoneId);
                if (z) setSelectedZone(z);
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
export default App;
