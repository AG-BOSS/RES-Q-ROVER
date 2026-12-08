// Search Coverage & Metrics Card for RES-Q ROVER (Phase 1)

import React from 'react';
import { MissionMetrics, RoverState } from '../../types/simulation';
import { PieChart, CheckCircle2, Footprints, Target } from 'lucide-react';

interface CoverageStatsCardProps {
  metrics: MissionMetrics;
  state: RoverState;
}

export const CoverageStatsCard: React.FC<CoverageStatsCardProps> = ({ metrics, state }) => {
  const visited = metrics.visitedZones ?? metrics.zonesSearched;
  const unvisited = metrics.unvisitedZones ?? Math.max(0, metrics.totalZones - visited);
  const isComplete = state === 'COMPLETE';
  const statusLabel = isComplete
    ? 'ALL ACCESSIBLE SECTORS SEARCHED'
    : state === 'PAUSED'
      ? 'SWEEP PAUSED'
      : state === 'IDLE'
        ? 'READY — NOT STARTED'
        : 'SWEEP IN PROGRESS';

  return (
    <div className="ops-panel p-3.5 flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <PieChart className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Search coverage
          </h3>
        </div>
        <span
          className={`text-[11px] font-mono px-2 py-0.5 rounded font-bold border ${
            isComplete
              ? 'bg-orange-950 text-orange-300 border-orange-700'
              : 'bg-emerald-950 text-emerald-300 border-emerald-800'
          }`}
        >
          {statusLabel}
        </span>
      </div>

      {/* Coverage Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-gray-400">Accessible-sector coverage:</span>
          <span className="text-emerald-400 font-bold text-sm">{metrics.coveragePercentage}%</span>
        </div>
        <div className="w-full bg-command-surfaceLight h-2.5 rounded-sm overflow-hidden border border-command-border p-0.5">
          <div
            className=" from-emerald-500 via-teal-400 to-orange-400 h-full rounded-sm transition-all duration-300"
            style={{ width: `${Math.min(100, metrics.coveragePercentage)}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono text-gray-400 pt-0.5">
          <span>{visited} of {metrics.totalZones} accessible sectors searched</span>
          <span>{unvisited} accessible remaining</span>
        </div>
      </div>

      {/* Breakdown Stats Grid */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
        <div className="bg-command-surfaceLight/80 p-2 rounded-sm border border-command-border">
          <div className="flex items-center justify-center space-x-1 text-gray-400 text-[11px] mb-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>VISITED</span>
          </div>
          <span className="text-emerald-400 font-bold text-base">{visited}</span>
          <span className="text-[11px] text-gray-400 block">Zones</span>
        </div>

        <div className="bg-command-surfaceLight/80 p-2 rounded-sm border border-command-border">
          <div className="flex items-center justify-center space-x-1 text-gray-400 text-[11px] mb-1">
            <Target className="w-3 h-3 text-gray-300" />
            <span>UNVISITED</span>
          </div>
          <span className="text-slate-300 font-bold text-base">{unvisited}</span>
          <span className="text-[11px] text-gray-400 block">Zones</span>
        </div>

        <div className="bg-command-surfaceLight/80 p-2 rounded-sm border border-command-border">
          <div className="flex items-center justify-center space-x-1 text-gray-400 text-[11px] mb-1">
            <Footprints className="w-3 h-3 text-amber-400" />
            <span>DISTANCE</span>
          </div>
          <span className="text-amber-400 font-bold text-base">{metrics.totalDistanceMeters}m</span>
          <span className="text-[11px] text-gray-400 block">Traversed</span>
        </div>
      </div>
    </div>
  );
};
