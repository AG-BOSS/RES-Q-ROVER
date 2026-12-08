// AI Search Decision Card for RES-Q ROVER (Phase 2B)
// Visualizes Next Target, Search Priority, Expected Survivor Evidence, and Explainable Heuristic Reasons

import React from 'react';
import { SearchDecision, RoverState } from '../../types/simulation';
import { Target, Sparkles } from 'lucide-react';

interface NextPriorityCardProps {
  decision: SearchDecision | null;
  state: RoverState;
}

export const NextPriorityCard: React.FC<NextPriorityCardProps> = ({ decision, state }) => {
  if (!decision) {
    return (
      <div className="ops-panel p-3.5 flex flex-col space-y-3">
        <div className="flex items-center justify-between border-b border-command-border pb-2">
          <div className="flex items-center space-x-2">
            <Target className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              Why this sector next
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-command-surfaceLight text-gray-300 border border-command-border">
            STANDBY
          </span>
        </div>
        <div className="p-4 rounded-sm bg-command-bg/60 border border-command-border text-center flex flex-col items-center justify-center space-y-1.5">
          <Target className="w-6 h-6 text-amber-500/50 animate-pulse" />
          <span className="text-sm font-bold text-gray-200">
            {state === 'COMPLETE'
              ? 'Mission complete — every accessible sector searched'
              : state === 'PAUSED'
                ? 'Mission paused'
                : 'No target selected yet'}
          </span>
          <p className="text-[13px] text-gray-300 max-w-xs">
            {state === 'COMPLETE'
              ? 'Review the triage tags and radio log below, or run the mission again.'
              : state === 'PAUSED'
                ? 'Resume the mission and the rover will re-evaluate its next sector.'
                : 'Start the mission and the rover will rank unsearched sectors by evidence, hazard and travel cost.'}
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
      : 'text-gray-300 bg-command-surfaceLight border-command-border';

  // Hazard Badge color
  const hazardColor =
    hazardRisk === 'HIGH'
      ? 'text-red-400 bg-red-950/60 border-red-800/80'
      : hazardRisk === 'MODERATE'
      ? 'text-amber-400 bg-amber-950/60 border-amber-800/80'
      : 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80';

  return (
    <div className="ops-panel p-3.5 flex flex-col space-y-3">
      {/* 1. Header: AI SEARCH DECISION */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Target className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Why this sector next
          </h3>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60">
          {state === 'IDLE' ? 'FIRST TARGET' : 'NEXT TARGET'}
        </span>
      </div>

      {/* 2. Target Sector & Priority Score Headline */}
      <div className="flex items-center justify-between bg-command-surfaceLight/90 p-2.5 rounded-sm border border-command-border">
        <div>
          <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
            {state === 'IDLE' ? 'FIRST TARGET WHEN STARTED' : 'NEXT TARGET'}
          </span>
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-black font-mono text-amber-400">
              Zone {targetZone.id}
            </span>
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-command-surfaceLight text-gray-300 border border-command-border uppercase">
              {targetZone.terrainType.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] font-mono text-gray-400 block uppercase">
            PRIORITY
          </span>
          <div className="flex items-baseline justify-end space-x-1">
            <span className="text-2xl font-black font-mono text-rescue-orange">
              {priorityScore}
            </span>
            <span className="text-xs font-mono text-gray-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* 3. Key Decision Metrics Grid */}
      <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-mono">
        {/* Expected Evidence */}
        <div className="p-2 rounded-sm bg-command-bg/80 border border-command-border">
          <span className="text-gray-400 block mb-0.5 uppercase tracking-tight">EXPECTED EVIDENCE</span>
          <span className={`inline-block px-1.5 py-0.5 rounded font-bold border ${evidenceColor}`}>
            {expectedSurvivorEvidence} (~{expectedProbabilityScore}%)
          </span>
        </div>

        {/* Hazard Risk */}
        <div className="p-2 rounded-sm bg-command-bg/80 border border-command-border">
          <span className="text-gray-400 block mb-0.5 uppercase tracking-tight">HAZARD RISK</span>
          <span className={`inline-block px-1.5 py-0.5 rounded font-bold border ${hazardColor}`}>
            {hazardRisk} ({targetZone.hazardScore}%)
          </span>
        </div>

        {/* Travel Cost */}
        <div className="p-2 rounded-sm bg-command-bg/80 border border-command-border">
          <span className="text-gray-400 block mb-0.5 uppercase tracking-tight">TRAVEL COST</span>
          <span className="inline-block px-1.5 py-0.5 rounded font-bold text-teal-400 bg-teal-950/60 border border-teal-800/80">
            {travelCostCategory} ({travelCostMeters}m)
          </span>
        </div>
      </div>

      {/* 4. Multi-Objective Heuristic Contributions */}
      <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-mono bg-command-bg/60 p-1.5 rounded-sm border border-command-border">
        <div className="p-1 rounded bg-command-surfaceLight border border-command-border">
          <span className="text-gray-400 block text-[11px]">Evidence</span>
          <span className="text-emerald-400 font-bold">+{components.survivorContribution}</span>
        </div>
        <div className="p-1 rounded bg-command-surfaceLight border border-command-border">
          <span className="text-gray-400 block text-[11px]">Correl.</span>
          <span className="text-emerald-400 font-bold">+{components.evidenceContribution}</span>
        </div>
        <div className="p-1 rounded bg-command-surfaceLight border border-command-border">
          <span className="text-gray-400 block text-[11px]">Explore</span>
          <span className="text-amber-400 font-bold">+{components.explorationBonus}</span>
        </div>
        <div className="p-1 rounded bg-command-surfaceLight border border-command-border">
          <span className="text-gray-400 block text-[11px]">Hazard</span>
          <span className="text-red-400 font-bold">-{components.hazardPenalty}</span>
        </div>
        <div className="p-1 rounded bg-command-surfaceLight border border-command-border">
          <span className="text-gray-400 block text-[11px]">Travel</span>
          <span className="text-teal-400 font-bold">-{components.travelCostPenalty}</span>
        </div>
      </div>

      {/* 5. Explainable Decision Reasons */}
      <div className="bg-amber-950/15 border border-amber-900/30 rounded-sm p-2.5 space-y-1.5">
        <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-amber-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>OPERATOR BRIEFING — WHY:</span>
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
      <p className="text-[11px] font-mono text-gray-400 italic text-center leading-tight">
        Simulated proof-of-concept — not real survivor confirmation.
      </p>
    </div>
  );
};
