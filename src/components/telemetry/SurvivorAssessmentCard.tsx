// Survivor assessment & Explainable Fusion Card for RES-Q ROVER (Phase 2A)
// Computes and displays explainable multi-sensor survivor probability, evidence breakdown, and assessment history

import React from 'react';
import { SurvivorAssessment } from '../../types/simulation';
import { Cpu, AlertCircle } from 'lucide-react';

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
        return 'bg-command-surfaceLight text-slate-300 border-command-border';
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
        return 'bg-teal-950/80 text-teal-300 border-teal-800/60';
      default:
        return 'bg-command-surfaceLight text-gray-300 border-command-border';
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

  if (!assessment) {
    return (
      <section aria-label="Survivor assessment" className="ops-panel p-3.5">
        <h3 className="border-b border-command-border pb-2 text-xl font-bold uppercase leading-none text-paper">
          Survivor assessment
        </h3>
        <p className="py-4 text-center text-[13px] text-gray-300">
          Sector {currentZoneId ?? '—'} has not been searched yet, so there is no survivor
          assessment for it. Assessments appear when the rover enters a sector.
        </p>
      </section>
    );
  }

  return (
    <div className="ops-panel p-3.5 flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-rescue-orange" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Survivor assessment
          </h3>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[11px]">
          <span className="text-gray-400">SECTOR:</span>
          <span className="font-bold text-orange-300 bg-command-bg px-2 py-0.5 rounded border border-command-border">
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
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-sm border border-command-border flex flex-col justify-between">
          <span className="text-[11px] text-gray-400">SURVIVOR PROBABILITY</span>
          <div className="flex items-baseline space-x-1 my-0.5">
            <span className={`text-xl font-extrabold ${getProbColor(prob)}`}>
              {prob}%
            </span>
          </div>
          <div className="w-full bg-command-surfaceLight h-1.5 rounded-sm overflow-hidden">
            <div
              className={`h-full rounded-sm transition-all duration-300 ${
                prob >= 70 ? 'bg-red-500' : prob >= 40 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${prob}%` }}
            />
          </div>
        </div>

        {/* 2. Evidence Strength */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-sm border border-command-border flex flex-col justify-between">
          <span className="text-[11px] text-gray-400">EVIDENCE STRENGTH</span>
          <div className="text-xl font-extrabold text-white my-0.5">
            {strength}%
          </div>
          <div className="text-[11px] text-gray-400">
            Hazard Penalty: <span className="text-rose-400 font-semibold">-{assessment?.hazardPenalty ?? 0}%</span>
          </div>
        </div>

        {/* 3. Confidence Status */}
        <div className="bg-command-surfaceLight/80 p-2.5 rounded-sm border border-command-border flex flex-col justify-between">
          <span className="text-[11px] text-gray-400">CONFIDENCE LEVEL</span>
          <div className={`text-base font-bold my-0.5 ${getProbColor(prob)}`}>
            {confidence}
          </div>
          <div className="text-[11px] text-gray-400">
            {confidence === 'HIGH' ? 'High Multi-Sensor Concordance' : confidence === 'MODERATE' ? 'Moderate Evidence' : 'Baseline / Inconclusive'}
          </div>
        </div>
      </div>

      {/* Explainable Contributing Evidence */}
      <div className="space-y-1.5 bg-command-bg/70 p-2.5 rounded-sm border border-command-border">
        <div className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider">
          Contributing Evidence (Explainable Fusion):
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[11px]">Thermal:</span>
            <span className={`px-1.5 py-0.5 rounded text-[11px] border ${getEvidencePill(assessment?.explanation.thermal ?? 'negative')}`}>
              {assessment?.explanation.thermal ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[11px]">Audio:</span>
            <span className={`px-1.5 py-0.5 rounded text-[11px] border ${getEvidencePill(assessment?.explanation.audio ?? 'negative')}`}>
              {assessment?.explanation.audio ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[11px]">CO2 Delta:</span>
            <span className={`px-1.5 py-0.5 rounded text-[11px] border ${getEvidencePill(assessment?.explanation.co2Delta ?? 'negative')}`}>
              {assessment?.explanation.co2Delta ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[11px]">Camera:</span>
            <span className={`px-1.5 py-0.5 rounded text-[11px] border ${getEvidencePill(assessment?.explanation.camera ?? 'negative')}`}>
              {assessment?.explanation.camera ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[11px]">Spatial:</span>
            <span className={`px-1.5 py-0.5 rounded text-[11px] border ${getEvidencePill(assessment?.explanation.spatial ?? 'negative')}`}>
              {assessment?.explanation.spatial ?? 'negative'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-command-surfaceLight/60 px-2 py-1 rounded border border-command-border/60">
            <span className="text-gray-400 text-[11px]">Hazard:</span>
            <span className={`px-1.5 py-0.5 rounded text-[11px] border ${getHazardPill(assessment?.explanation.hazard ?? 'low')}`}>
              {assessment?.explanation.hazard ?? 'low'}
            </span>
          </div>
        </div>
      </div>

      {/* Recently Assessed Zones Table */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-bold uppercase tracking-wider">
          <span>Recently Assessed Sectors:</span>
          <span>{assessedHistory.length} Visited</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 font-mono text-xs max-h-24 overflow-y-auto pr-1">
          {recentAssessed.length === 0 ? (
            <div className="col-span-full text-center text-gray-400 py-2 text-[11px]">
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
                      ? 'bg-command-surfaceLight border-orange-500/70 text-white'
                      : 'bg-command-surfaceLight/50 border-command-border/60 text-gray-300'
                  }`}
                >
                  <span className="font-bold text-[11px]">{item.zoneId}</span>
                  <span className={`font-extrabold text-[11px] ${getProbColor(item.survivorProbability)}`}>
                    {item.survivorProbability}%
                  </span>
                  <span
                    className={`text-[11px] px-1 py-0.5 rounded font-semibold border ${getConfidenceBadge(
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
      <div className="flex items-center space-x-1.5 text-[11px] font-mono text-orange-400/80 bg-orange-950/20 px-2.5 py-1.5 rounded-sm border border-orange-900/30">
        <AlertCircle className="w-3.5 h-3.5 text-orange-400 shrink-0" />
        <span>
          Simulated proof-of-concept — not real survivor confirmation.
        </span>
      </div>
    </div>
  );
};
