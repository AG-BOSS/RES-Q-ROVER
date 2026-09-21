// Search Coverage & Metrics Card for RES-Q ROVER (Phase 1)

import React from 'react';
import { MissionMetrics } from '../../types/simulation';
import { PieChart, CheckCircle2, Footprints, Target, Map } from 'lucide-react';

interface CoverageStatsCardProps {
  metrics: MissionMetrics;
}

export const CoverageStatsCard: React.FC<CoverageStatsCardProps> = ({ metrics }) => {
  const visited = metrics.visitedZones ?? metrics.zonesSearched;
  const unvisited = metrics.unvisitedZones ?? Math.max(0, metrics.totalZones - visited);
  const isComplete = metrics.coveragePercentage >= 100;

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <PieChart className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Search Coverage & Progress
          </h3>
        </div>
        <span
          className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
            isComplete
              ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
              : 'bg-emerald-950 text-emerald-300 border-emerald-800'
          }`}
        >
          {isComplete ? 'ALL SECTORS SEARCHED' : 'SWEEP IN PROGRESS'}
        </span>
      </div>

      {/* Coverage Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-gray-400">Deterministic Coverage:</span>
          <span className="text-emerald-400 font-bold text-sm">{metrics.coveragePercentage}%</span>
        </div>
        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700 p-0.5">
          <div
            className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, metrics.coveragePercentage)}%` }}
          />
        </div>
        <div className="flex justify-between text-[10.5px] font-mono text-gray-400 pt-0.5">
          <span>{visited} of {metrics.totalZones} Sectors Visited</span>
          <span>{unvisited} Sectors Remaining</span>
        </div>
      </div>

      {/* Breakdown Stats Grid */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
        <div className="bg-command-surfaceLight/80 p-2 rounded-lg border border-command-border">
          <div className="flex items-center justify-center space-x-1 text-gray-400 text-[10px] mb-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>VISITED</span>
          </div>
          <span className="text-emerald-400 font-bold text-base">{visited}</span>
          <span className="text-[9px] text-gray-500 block">Zones</span>
        </div>

        <div className="bg-command-surfaceLight/80 p-2 rounded-lg border border-command-border">
          <div className="flex items-center justify-center space-x-1 text-gray-400 text-[10px] mb-1">
            <Target className="w-3 h-3 text-slate-400" />
            <span>UNVISITED</span>
          </div>
          <span className="text-slate-300 font-bold text-base">{unvisited}</span>
          <span className="text-[9px] text-gray-500 block">Zones</span>
        </div>

        <div className="bg-command-surfaceLight/80 p-2 rounded-lg border border-command-border">
          <div className="flex items-center justify-center space-x-1 text-gray-400 text-[10px] mb-1">
            <Footprints className="w-3 h-3 text-amber-400" />
            <span>DISTANCE</span>
          </div>
          <span className="text-amber-400 font-bold text-base">{metrics.totalDistanceMeters}m</span>
          <span className="text-[9px] text-gray-500 block">Traversed</span>
        </div>
      </div>
    </div>
  );
};
