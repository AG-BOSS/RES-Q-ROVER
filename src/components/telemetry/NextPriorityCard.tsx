// AI Search Decision Card for RES-Q ROVER (Phase 2B)
// Visualizes Next Target, Search Priority, Expected Survivor Evidence, and Explainable Heuristic Reasons

import React from 'react';
import { SearchDecision } from '../../types/simulation';
import { Target, CheckCircle2, ShieldAlert, Navigation, Sparkles, Activity } from 'lucide-react';

interface NextPriorityCardProps {
  decision: SearchDecision | null;
}

export const NextPriorityCard: React.FC<NextPriorityCardProps> = ({ decision }) => {
  if (!decision) {
    return (
      <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-command-border pb-2">
          <div className="flex items-center space-x-2">
            <Target className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              AI SEARCH DECISION
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            STANDBY
          </span>
        </div>
        <div className="p-4 rounded-lg bg-command-bg/60 border border-command-border text-center flex flex-col items-center justify-center space-y-1.5">
          <Target className="w-6 h-6 text-amber-500/50 animate-pulse" />
          <span className="text-xs font-bold text-gray-300">
            Autonomous Target Evaluation Standing By
          </span>
          <p className="text-[10px] text-gray-500 max-w-xs">
            Awaiting mission start or evaluating next unvisited sector candidates via multi-factor heuristic ranking.
          </p>
        </div>
      </div>
    );
  }

  const {
    targetZone,
    priorityScore,
    expectedSurvivorEvidence,
    expectedProbabilityScore,
    hazardRisk,
    travelCostMeters,
    travelCostCategory,
    decisionReasons,
    components,
  } = decision;

  // Evidence Badge color
  const evidenceColor =
    expectedSurvivorEvidence === 'HIGH'
      ? 'text-rose-400 bg-rose-950/60 border-rose-800/80'
      : expectedSurvivorEvidence === 'MODERATE'
      ? 'text-amber-400 bg-amber-950/60 border-amber-800/80'
      : 'text-gray-300 bg-slate-800 border-slate-700';

  // Hazard Badge color
  const hazardColor =
    hazardRisk === 'HIGH'
      ? 'text-red-400 bg-red-950/60 border-red-800/80'
      : hazardRisk === 'MODERATE'
      ? 'text-amber-400 bg-amber-950/60 border-amber-800/80'
      : 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80';

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-3">
      {/* 1. Header: AI SEARCH DECISION */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Target className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            AI SEARCH DECISION
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60">
          PRIORITY NAVIGATION
        </span>
      </div>

      {/* 2. Target Sector & Priority Score Headline */}
      <div className="flex items-center justify-between bg-command-surfaceLight/90 p-2.5 rounded-lg border border-command-border">
        <div>
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
            NEXT TARGET
          </span>
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-black font-mono text-amber-400">
              Zone {targetZone.id}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-gray-300 border border-slate-700 uppercase">
              {targetZone.terrainType.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-mono text-gray-400 block uppercase">
            PRIORITY
          </span>
          <div className="flex items-baseline justify-end space-x-1">
            <span className="text-2xl font-black font-mono text-telemetry-cyan">
              {priorityScore}
            </span>
            <span className="text-xs font-mono text-gray-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* 3. Key Decision Metrics Grid */}
      <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono">
        {/* Expected Evidence */}
        <div className="p-2 rounded-lg bg-command-bg/80 border border-command-border">
          <span className="text-gray-400 block mb-0.5 uppercase tracking-tight">EXPECTED EVIDENCE</span>
          <span className={`inline-block px-1.5 py-0.5 rounded font-bold border ${evidenceColor}`}>
            {expectedSurvivorEvidence} (~{expectedProbabilityScore}%)
          </span>
        </div>

        {/* Hazard Risk */}
        <div className="p-2 rounded-lg bg-command-bg/80 border border-command-border">
          <span className="text-gray-400 block mb-0.5 uppercase tracking-tight">HAZARD RISK</span>
          <span className={`inline-block px-1.5 py-0.5 rounded font-bold border ${hazardColor}`}>
            {hazardRisk} ({targetZone.hazardScore}%)
          </span>
        </div>

        {/* Travel Cost */}
        <div className="p-2 rounded-lg bg-command-bg/80 border border-command-border">
          <span className="text-gray-400 block mb-0.5 uppercase tracking-tight">TRAVEL COST</span>
          <span className="inline-block px-1.5 py-0.5 rounded font-bold text-sky-400 bg-sky-950/60 border border-sky-800/80">
            {travelCostCategory} ({travelCostMeters}m)
          </span>
        </div>
      </div>

      {/* 4. Multi-Objective Heuristic Contributions */}
      <div className="grid grid-cols-5 gap-1 text-center text-[9.5px] font-mono bg-command-bg/60 p-1.5 rounded-lg border border-command-border">
        <div className="p-1 rounded bg-slate-900/60 border border-slate-800/80">
          <span className="text-gray-400 block text-[9px]">Evidence</span>
          <span className="text-emerald-400 font-bold">+{components.survivorContribution}</span>
        </div>
        <div className="p-1 rounded bg-slate-900/60 border border-slate-800/80">
          <span className="text-gray-400 block text-[9px]">Correl.</span>
          <span className="text-emerald-400 font-bold">+{components.evidenceContribution}</span>
        </div>
        <div className="p-1 rounded bg-slate-900/60 border border-slate-800/80">
          <span className="text-gray-400 block text-[9px]">Explore</span>
          <span className="text-amber-400 font-bold">+{components.explorationBonus}</span>
        </div>
        <div className="p-1 rounded bg-slate-900/60 border border-slate-800/80">
          <span className="text-gray-400 block text-[9px]">Hazard</span>
          <span className="text-red-400 font-bold">-{components.hazardPenalty}</span>
        </div>
        <div className="p-1 rounded bg-slate-900/60 border border-slate-800/80">
          <span className="text-gray-400 block text-[9px]">Travel</span>
          <span className="text-sky-400 font-bold">-{components.travelCostPenalty}</span>
        </div>
      </div>

      {/* 5. Explainable Decision Reasons */}
      <div className="bg-amber-950/15 border border-amber-900/30 rounded-lg p-2.5 space-y-1.5">
        <div className="flex items-center space-x-1.5 text-[10.5px] font-mono font-bold text-amber-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>AI DECISION RATIONALE:</span>
        </div>
        <div className="space-y-1">
          {decisionReasons.map((reason, idx) => (
            <div key={idx} className="flex items-start space-x-1.5 text-[11px] font-mono text-gray-300">
              <span className="text-emerald-400 font-bold shrink-0">✓</span>
              <span>{reason}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Scientific Proof-of-Concept Disclaimer */}
      <p className="text-[9px] font-mono text-gray-500 italic text-center leading-tight">
        Simulated AI proof-of-concept — not real survivor confirmation.
      </p>
    </div>
  );
};
