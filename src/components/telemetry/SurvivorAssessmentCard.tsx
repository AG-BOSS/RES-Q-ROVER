// AI Survivor Assessment & Explainable Fusion Card for RES-Q ROVER (Phase 2A)
// Computes and displays explainable multi-sensor survivor probability, evidence breakdown, and assessment history

import React from 'react';
import { SurvivorAssessment } from '../../types/simulation';
import { Cpu, ShieldAlert, Sparkles, Activity, AlertCircle } from 'lucide-react';

interface SurvivorAssessmentCardProps {
  assessment: SurvivorAssessment | null;
  assessedHistory: SurvivorAssessment[];
  currentZoneId?: string;
}

export const SurvivorAssessmentCard: React.FC<SurvivorAssessmentCardProps> = ({
  assessment,
  assessedHistory,
  currentZoneId,
}) => {
  const prob = assessment?.survivorProbability ?? 0;
  const strength = assessment?.evidenceStrength ?? 0;
  const confidence = assessment?.confidence ?? 'LOW';

  const getConfidenceBadge = (conf: 'LOW' | 'MODERATE' | 'HIGH') => {
    switch (conf) {
      case 'HIGH':
        return 'bg-red-950 text-red-300 border-red-600 font-bold';
      case 'MODERATE':
        return 'bg-amber-950 text-amber-300 border-amber-600 font-bold';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getProbColor = (p: number) => {
    if (p >= 70) return 'text-red-400';
    if (p >= 40) return 'text-amber-400';
    return 'text-emerald-400';
  };

  const getEvidencePill = (val: 'positive' | 'moderate' | 'weak' | 'negative') => {
    switch (val) {
      case 'positive':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60 font-semibold';
      case 'moderate':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/60 font-semibold';
      case 'weak':
        return 'bg-sky-950/80 text-sky-300 border-sky-800/60';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-800';
    }
  };

  const getHazardPill = (val: 'low' | 'moderate' | 'high') => {
    switch (val) {
      case 'high':
        return 'bg-red-950/80 text-red-300 border-red-700/60 font-semibold';
      case 'moderate':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/60 font-semibold';
      default:
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    }
  };

  // Display up to the last 6 assessed sectors
  const recentAssessed = assessedHistory.slice(-6);

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-telemetry-cyan" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            AI Survivor Assessment
          </h3>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[10px]">
          <span className="text-gray-400">SECTOR:</span>
          <span className="font-bold text-cyan-300 bg-command-bg px-2 py-0.5 rounded border border-command-border">
            {assessment?.zoneId || currentZoneId || 'A1'}
          </span>
          <span className={`px-2 py-0.5 rounded border ${getConfidenceBadge(confidence)}`}>
            {confidence} CONFIDENCE
          </span>
        </div>
      </div>

      {/* Primary Metrics: Probability, Evidence Strength, Confidence */}
      <div className="grid grid-cols-3 gap-2.5 text-xs font-mono">
        {/* 1. Survivor Probability */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <span className="text-[10px] text-gray-400">SURVIVOR PROBABILITY</span>
          <div className="flex items-baseline space-x-1 my-0.5">
            <span className={`text-xl font-extrabold ${getProbColor(prob)}`}>
              {prob}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                prob >= 70 ? 'bg-red-500' : prob >= 40 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${prob}%` }}
            />
          </div>
        </div>

        {/* 2. Evidence Strength */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <span className="text-[10px] text-gray-400">EVIDENCE STRENGTH</span>
          <div className="text-xl font-extrabold text-white my-0.5">
            {strength}%
          </div>
          <div className="text-[9.5px] text-gray-400">
            Hazard Penalty: <span className="text-rose-400 font-semibold">-{assessment?.hazardPenalty ?? 0}%</span>
          </div>
        </div>

        {/* 3. Confidence Status */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-lg border border-command-border flex flex-col justify-between">
          <span className="text-[10px] text-gray-400">CONFIDENCE LEVEL</span>
          <div className={`text-base font-bold my-0.5 ${getProbColor(prob)}`}>
            {confidence}
          </div>
          <div className="text-[9.5px] text-gray-400">
            {confidence === 'HIGH' ? 'High Multi-Sensor Concordance' : confidence === 'MODERATE' ? 'Moderate Evidence' : 'Baseline / Inconclusive'}
          </div>
        </div>
      </div>

      {/* Explainable Contributing Evidence */}
      <div className="space-y-1.5 bg-command-bg/70 p-2.5 rounded-lg border border-command-border">
        <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">
          Contributing Evidence (Explainable Fusion):
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[10px]">Thermal:</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] border ${getEvidencePill(assessment?.explanation.thermal ?? 'negative')}`}>
              {assessment?.explanation.thermal ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[10px]">Audio:</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] border ${getEvidencePill(assessment?.explanation.audio ?? 'negative')}`}>
              {assessment?.explanation.audio ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[10px]">CO2 Delta:</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] border ${getEvidencePill(assessment?.explanation.co2Delta ?? 'negative')}`}>
              {assessment?.explanation.co2Delta ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[10px]">Camera:</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] border ${getEvidencePill(assessment?.explanation.camera ?? 'negative')}`}>
              {assessment?.explanation.camera ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[10px]">Spatial:</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] border ${getEvidencePill(assessment?.explanation.spatial ?? 'negative')}`}>
              {assessment?.explanation.spatial ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[10px]">Hazard:</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] border ${getHazardPill(assessment?.explanation.hazard ?? 'low')}`}>
              {assessment?.explanation.hazard ?? 'low'}
            </span>
          </div>
        </div>
      </div>

      {/* Recently Assessed Zones Table */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider">
          <span>Recently Assessed Sectors:</span>
          <span>{assessedHistory.length} Visited</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 font-mono text-xs max-h-24 overflow-y-auto pr-1">
          {recentAssessed.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-2 text-[11px]">
              No sectors assessed yet. Start mission to assess terrain.
            </div>
          ) : (
            recentAssessed.map(item => {
              const isCurrent = item.zoneId === (assessment?.zoneId || currentZoneId);
              return (
                <div
                  key={item.zoneId}
                  className={`flex items-center justify-between px-2 py-1 rounded border transition-colors ${
                    isCurrent
                      ? 'bg-command-surfaceLight border-cyan-500/70 text-white'
                      : 'bg-command-surfaceLight/50 border-command-border/60 text-gray-300'
                  }`}
                >
                  <span className="font-bold text-[11px]">{item.zoneId}</span>
                  <span className={`font-extrabold text-[11px] ${getProbColor(item.survivorProbability)}`}>
                    {item.survivorProbability}%
                  </span>
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded font-semibold border ${getConfidenceBadge(
                      item.confidence
                    )}`}
                  >
                    {item.confidence}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Scientific Proof-of-Concept Disclaimer */}
      <div className="flex items-center space-x-1.5 text-[9.5px] font-mono text-cyan-400/80 bg-cyan-950/20 px-2.5 py-1.5 rounded-lg border border-cyan-900/30">
        <AlertCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>
          Simulated AI proof-of-concept — not real survivor confirmation.
        </span>
      </div>
    </div>
  );
};
