// Dedicated Rover Status & Kinematics Panel for RES-Q ROVER (Phase 1)

import React from 'react';
import { RoverKinematics, RoverState, Zone, MissionMetrics, DisasterMode } from '../../types/simulation';
import { Navigation, Compass, BatteryCharging, Wifi, Footprints, Clock, MapPin, Gauge } from 'lucide-react';

interface RoverStatusCardProps {
  state: RoverState;
  kinematics: RoverKinematics;
  currentZone: Zone | null;
  metrics: MissionMetrics;
  mode: DisasterMode;
}

export const RoverStatusCard: React.FC<RoverStatusCardProps> = ({
  state,
  kinematics,
  currentZone,
  metrics,
  mode,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusBadge = () => {
    switch (state) {
      case 'SEARCHING':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 text-xs font-mono font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>SEARCHING</span>
          </span>
        );
      case 'DEEP_SCAN':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-purple-950 text-purple-300 border border-purple-700 text-xs font-mono font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            <span>DEEP SCAN</span>
          </span>
        );
      case 'PAUSED':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-amber-950 text-amber-300 border border-amber-700 text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>PAUSED</span>
          </span>
        );
      case 'COMPLETE':
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700 text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>MISSION COMPLETE</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            <span>IDLE / STANDBY</span>
          </span>
        );
    }
  };

  const headingDegrees = Math.round((kinematics.headingRad * 180) / Math.PI);
  const normalizedDegrees = ((headingDegrees % 360) + 360) % 360;

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Navigation className="w-4 h-4 text-telemetry-cyan animate-pulse" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Rover Status & Navigation
          </h3>
        </div>
        {getStatusBadge()}
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
        {/* Current Zone */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>CURRENT ZONE</span>
            <MapPin className="w-3.5 h-3.5 text-telemetry-cyan" />
          </div>
          <div className="text-lg font-bold text-white mt-1">
            {kinematics.currentZoneId || 'A1'}
          </div>
          <div className="text-[10px] text-gray-400">
            {currentZone?.terrainType ? currentZone.terrainType.replace('_', ' ') : 'CLEAR TERRAIN'}
          </div>
        </div>

        {/* Real-Time Coordinates */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>COORDINATES</span>
            <Compass className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-base font-bold text-teal-300 mt-1">
            [{kinematics.x.toFixed(2)}, {kinematics.y.toFixed(2)}]
          </div>
          <div className="text-[10px] text-gray-400">
            Grid [R{currentZone?.row ?? 0}, C{currentZone?.col ?? 0}] • {normalizedDegrees}°
          </div>
        </div>

        {/* Distance Travelled */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>DISTANCE</span>
            <Footprints className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-amber-300 mt-1">
            {metrics.totalDistanceMeters} m
          </div>
          <div className="text-[10px] text-gray-400">
            Speed: {kinematics.speed}x
          </div>
        </div>

        {/* Mission Time */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>MISSION TIME</span>
            <Clock className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-purple-300 mt-1">
            {formatTime(metrics.missionDurationSec)}
          </div>
          <div className="text-[10px] text-gray-400">
            Disaster: {mode}
          </div>
        </div>
      </div>

      {/* Subsystem Health: Battery & Signal */}
      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
        <div className="bg-command-surfaceLight/60 p-2 rounded-lg border border-command-border/60 flex items-center justify-between font-mono text-xs">
          <div className="flex items-center space-x-1.5 text-gray-400">
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px]">Chassis Battery</span>
          </div>
          <span className="font-bold text-emerald-400">{kinematics.batteryPct}%</span>
        </div>

        <div className="bg-command-surfaceLight/60 p-2 rounded-lg border border-command-border/60 flex items-center justify-between font-mono text-xs">
          <div className="flex items-center space-x-1.5 text-gray-400">
            <Wifi className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px]">RF Mesh Signal</span>
          </div>
          <span className="font-bold text-cyan-400">{kinematics.signalStrengthPct}%</span>
        </div>
      </div>
    </div>
  );
};
