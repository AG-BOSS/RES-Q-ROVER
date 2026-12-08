// Mission Summary & Statistics Card for RES-Q ROVER (Phase 3D)
// Comprehensive real-time operational summary of autonomous disaster reconnaissance
// Derived exclusively from existing simulation engine state, metrics, and zone intelligence

import React from 'react';
import { RoverState, DisasterMode, MissionMetrics, Zone } from '../../types/simulation';
import {
  Activity,
  Clock,
  Navigation,
  PieChart,
  Scan,
  ShieldAlert,
  HelpCircle,
  Flame,
  MapPin,
} from 'lucide-react';

interface MissionSummaryCardProps {
  state: RoverState;
  mode: DisasterMode;
  metrics: MissionMetrics;
  grid: Zone[][];
  elapsedSeconds: number;
}

export const MissionSummaryCard: React.FC<MissionSummaryCardProps> = ({
  state,
  mode,
  metrics,
  grid,
  elapsedSeconds,
}) => {
  // Derive all metrics directly from existing simulation grid and metrics state
  const {
    accessibleCount,
    searchedCount,
    deepScansCount,
    survivorCandidatesCount,
    unresolvedCount,
    highHazardCount,
    coveragePct,
  } = (() => {
    const allZones = grid.flat();
    const accessible = allZones.filter(z => z.isAccessible);
    const accessibleCount = accessible.length;
    const searched = accessible.filter(z => z.searchStatus !== 'UNSEARCHED');
    const searchedCount = searched.length;

    // Deep Scans: Count zones where deepScanPasses > 0
    const deepScansCount = allZones.filter(z => (z.deepScanPasses || 0) > 0).length;

    // Survivor Candidates: Count zones where deepScanResult.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
    const survivorCandidatesCount = allZones.filter(
      z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
    ).length;

    // Unresolved Zones: Count zones with unresolved / inconclusive dwell
    const unresolvedCount = allZones.filter(
      z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE'
    ).length;

    // High Hazard Zones: Count zones with hazardScore >= 70
    const highHazardCount = allZones.filter(z => z.hazardScore >= 70).length;

    // Coverage %
    const coveragePct =
      accessibleCount > 0
        ? Math.min(100, Math.round((searchedCount / accessibleCount) * 100))
        : metrics.coveragePercentage;

    return {
      accessibleCount,
      searchedCount,
      deepScansCount,
      survivorCandidatesCount,
      unresolvedCount,
      highHazardCount,
      coveragePct,
    };
  })();

  const isComplete = state === 'COMPLETE';
  const completionStatus =
    state === 'COMPLETE'
      ? 'MISSION COMPLETE'
      : state === 'PAUSED'
        ? 'MISSION PAUSED'
        : state === 'IDLE'
          ? 'READY TO START'
          : 'MISSION IN PROGRESS';

  // Format Elapsed Time as MM:SS
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = Math.floor(elapsedSeconds % 60);
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const getStateStyle = (currentState: RoverState) => {
    switch (currentState) {
      case 'SEARCHING':
        return 'bg-orange-950/80 text-orange-300 border-orange-700/80 animate-pulse';
      case 'DEEP_SCAN':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/80 animate-pulse';
      case 'PAUSED':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/80';
      case 'COMPLETE':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80';
      default:
        return 'bg-command-surfaceLight text-gray-400 border-command-border';
    }
  };

  return (
    <div className="ops-panel p-3.5 flex flex-col space-y-3">
      {/* 1. Header: Mission Status & Completion Status */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-orange-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
            MISSION SUMMARY
          </h3>
        </div>

        {/* Status Badges */}
        <div className="flex items-center space-x-2 text-[11px]">
          {/* Disaster Mode */}
          <span className="px-2 py-0.5 rounded font-bold border border-command-border bg-command-surfaceLight text-gray-300">
            {mode}
          </span>

          {/* Rover State Pill */}
          <span
            className={`px-2 py-0.5 rounded font-bold border uppercase tracking-wider ${getStateStyle(
              state
            )}`}
          >
            {state}
          </span>

          {/* Completion Status */}
          <span
            className={`px-2.5 py-0.5 rounded font-bold border uppercase tracking-wider ${
              isComplete
                ? 'bg-emerald-900/80 text-emerald-200 border-emerald-600'
                : 'bg-orange-950 text-orange-300 border-orange-800'
            }`}
          >
            {completionStatus}
          </span>
        </div>
      </div>

      {/* 2. Primary Metrics 4x2 Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {/* Mission Time */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-command-border/60 flex flex-col">
          <div className="flex items-center justify-between text-gray-400 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3 text-orange-400" />
              <span>TIME</span>
            </span>
            <span className="text-[11px] text-gray-400">T+{Math.floor(elapsedSeconds)}s</span>
          </div>
          <span className="text-base font-bold text-gray-100">{formattedTime}</span>
        </div>

        {/* Distance Travelled */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-command-border/60 flex flex-col">
          <div className="flex items-center justify-between text-gray-400 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <Navigation className="w-3 h-3 text-orange-400" />
              <span>DISTANCE</span>
            </span>
            <span className="text-[11px] text-gray-400">TRAVELLED</span>
          </div>
          <span className="text-base font-bold text-gray-100">{metrics.totalDistanceMeters} m</span>
        </div>

        {/* Sectors Searched */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-command-border/60 flex flex-col">
          <div className="flex items-center justify-between text-gray-400 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-emerald-400" />
              <span>SECTORS</span>
            </span>
            <span className="text-[11px] text-gray-400">{accessibleCount} ACCESSIBLE</span>
          </div>
          <span className="text-base font-bold text-emerald-400">
            {searchedCount} <span className="text-xs font-normal text-gray-400">/ {accessibleCount}</span>
          </span>
        </div>

        {/* Coverage % */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-command-border/60 flex flex-col">
          <div className="flex items-center justify-between text-gray-400 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <PieChart className="w-3 h-3 text-emerald-400" />
              <span>COVERAGE</span>
            </span>
            <span className="text-[11px] text-emerald-400 font-bold">{coveragePct}%</span>
          </div>
          <div className="w-full bg-command-surfaceLight h-2 rounded-sm overflow-hidden border border-command-border mt-1">
            <div
              className=" from-emerald-500 to-orange-400 h-full rounded-sm transition-all duration-300"
              style={{ width: `${coveragePct}%` }}
            />
          </div>
        </div>

        {/* Deep Scans */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-command-border/60 flex flex-col">
          <div className="flex items-center justify-between text-gray-400 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <Scan className="w-3 h-3 text-amber-400" />
              <span>DEEP SCANS</span>
            </span>
            <span className="text-[11px] text-gray-400">EXECUTED</span>
          </div>
          <span className="text-base font-bold text-amber-300">{deepScansCount}</span>
        </div>

        {/* Survivor Candidates */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-amber-900/40 bg-amber-950/20 flex flex-col">
          <div className="flex items-center justify-between text-amber-300 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <ShieldAlert className="w-3 h-3 text-amber-400" />
              <span>CANDIDATES</span>
            </span>
            <span className="text-[11px] text-amber-400 font-semibold">&ge;75% CONF</span>
          </div>
          <span className="text-base font-bold text-amber-300">{survivorCandidatesCount}</span>
        </div>

        {/* Unresolved Zones */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-amber-900/40 bg-amber-950/20 flex flex-col">
          <div className="flex items-center justify-between text-amber-300 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <HelpCircle className="w-3 h-3 text-amber-400" />
              <span>UNRESOLVED</span>
            </span>
            <span className="text-[11px] text-amber-400 font-semibold">AMBIGUOUS</span>
          </div>
          <span className="text-base font-bold text-amber-300">{unresolvedCount}</span>
        </div>

        {/* High Hazard Zones */}
        <div className="bg-command-surfaceLight/60 rounded-sm p-2 border border-rose-900/40 bg-rose-950/20 flex flex-col">
          <div className="flex items-center justify-between text-rose-300 text-[11px] mb-0.5">
            <span className="flex items-center space-x-1">
              <Flame className="w-3 h-3 text-rose-400" />
              <span>HAZARDS</span>
            </span>
            <span className="text-[11px] text-rose-400 font-semibold">&ge;70 INDEX</span>
          </div>
          <span className="text-base font-bold text-rose-300">{highHazardCount}</span>
        </div>
      </div>

      {/* 3. Search Result Summary Bar */}
      <div className="bg-command-surfaceLight rounded-sm p-2 border border-command-border/50 flex flex-wrap items-center justify-between text-[11px] gap-2">
        <div className="flex items-center space-x-3 text-gray-300">
          <span className="text-gray-400">SEARCH SUMMARY:</span>
          <span>
            <strong className="text-amber-300">{survivorCandidatesCount}</strong> Survivor Candidates
          </span>
          <span className="text-gray-400">•</span>
          <span>
            <strong className="text-amber-300">{unresolvedCount}</strong> Unresolved Areas
          </span>
          <span className="text-gray-400">•</span>
          <span>
            <strong className="text-rose-300">{highHazardCount}</strong> High-Hazard Areas
          </span>
        </div>

        <div className="flex items-center space-x-2 text-gray-400 text-[11px]">
          <span>Coverage: <strong className="text-emerald-400">{coveragePct}%</strong> ({searchedCount}/{accessibleCount} Sectors)</span>
        </div>
      </div>

      {/* Footer / AI Disclaimer */}
      <div className="border-t border-command-border pt-1 flex items-center justify-between text-[11px] text-gray-400">
        <span className="text-orange-400/80 font-medium">
          * Simulated proof-of-concept — not real survivor confirmation.
        </span>
        <span className="text-gray-400 shrink-0 ml-1">
          FIELD REPORT
        </span>
      </div>
    </div>
  );
};
