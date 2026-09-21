// Zone Intelligence Summary Card for RES-Q ROVER (Phase 2D)
// Dynamically computes and displays categorized zone intelligence:
// High-probability zones, Deep-scanned candidates, Unresolved zones, Hazard zones, and Search coverage

import React from 'react';
import { Zone } from '../../types/simulation';
import {
  BrainCircuit,
  Target,
  ShieldCheck,
  AlertTriangle,
  Flame,
  CheckCircle2,
} from 'lucide-react';

interface ZoneIntelligenceCardProps {
  grid: Zone[][];
}

export const ZoneIntelligenceCard: React.FC<ZoneIntelligenceCardProps> = ({ grid }) => {
  const allZones = grid.flat();
  const accessibleZones = allZones.filter(z => z.isAccessible);
  const searchedZones = accessibleZones.filter(z => z.searchStatus !== 'UNSEARCHED');

  // 1. High-probability zones: Searched accessible zones with survivor probability >= 70%
  const highProbabilityCount = searchedZones.filter(z => {
    const prob = z.finalProbability ?? z.survivorAssessment?.survivorProbability ?? 0;
    return prob >= 70;
  }).length;

  // 2. Deep-scanned candidates: High-confidence survivor candidates from Phase 2C
  const deepScannedCandidatesCount = searchedZones.filter(
    z => z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
  ).length;

  // 3. Unresolved zones: Evaluated zones where Deep Scan or assessment remained inconclusive / collapsed
  const unresolvedCount = searchedZones.filter(
    z => z.searchStatus === 'UNRESOLVED' || z.deepScanResult?.status === 'UNRESOLVED ZONE'
  ).length;

  // 4. Hazard zones: Zones with high environmental hazard severity (hazardScore >= 70)
  const hazardZonesCount = allZones.filter(z => z.hazardScore >= 70).length;

  // 5. Searched zones: Searched accessible vs total accessible
  const searchedCount = searchedZones.length;
  const totalAccessibleCount = accessibleZones.length;

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <BrainCircuit className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            ZONE INTELLIGENCE
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-semibold">
          TACTICAL STATE
        </span>
      </div>

      {/* Intelligence Metric Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        {/* High-probability zones */}
        <div className="p-2 rounded-lg bg-command-surfaceLight/80 border border-command-border flex items-center justify-between">
          <div className="flex items-center space-x-1.5 min-w-0 pr-1">
            <Target className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="text-gray-300 text-[11px] truncate">High-probability zones</span>
          </div>
          <span className="text-sm font-bold font-mono text-rose-400">
            {highProbabilityCount}
          </span>
        </div>

        {/* Deep-scanned candidates */}
        <div className="p-2 rounded-lg bg-command-surfaceLight/80 border border-command-border flex items-center justify-between">
          <div className="flex items-center space-x-1.5 min-w-0 pr-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-gray-300 text-[11px] truncate">Deep-scanned candidates</span>
          </div>
          <span className="text-sm font-bold font-mono text-emerald-400">
            {deepScannedCandidatesCount}
          </span>
        </div>

        {/* Unresolved zones */}
        <div className="p-2 rounded-lg bg-command-surfaceLight/80 border border-command-border flex items-center justify-between">
          <div className="flex items-center space-x-1.5 min-w-0 pr-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-gray-300 text-[11px] truncate">Unresolved zones</span>
          </div>
          <span className="text-sm font-bold font-mono text-amber-400">
            {unresolvedCount}
          </span>
        </div>

        {/* Hazard zones */}
        <div className="p-2 rounded-lg bg-command-surfaceLight/80 border border-command-border flex items-center justify-between">
          <div className="flex items-center space-x-1.5 min-w-0 pr-1">
            <Flame className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span className="text-gray-300 text-[11px] truncate">Hazard zones</span>
          </div>
          <span className="text-sm font-bold font-mono text-red-400">
            {hazardZonesCount}
          </span>
        </div>
      </div>

      {/* Searched zones coverage bar */}
      <div className="p-2 rounded-lg bg-command-bg/70 border border-command-border flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center space-x-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-telemetry-cyan shrink-0" />
          <span className="text-gray-400">Searched zones</span>
        </div>
        <div className="flex items-baseline space-x-1">
          <span className="text-xs font-bold text-telemetry-cyan">{searchedCount}</span>
          <span className="text-gray-500">/</span>
          <span className="text-gray-400">{totalAccessibleCount} accessible</span>
          <span className="text-gray-500 text-[10px]">
            ({totalAccessibleCount > 0 ? Math.round((searchedCount / totalAccessibleCount) * 100) : 0}%)
          </span>
        </div>
      </div>
    </div>
  );
};
