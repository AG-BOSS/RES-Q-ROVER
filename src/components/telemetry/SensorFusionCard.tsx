// AI Sensor Fusion Card for RES-Q ROVER
// Displays transparent mathematical breakdown of fused survivor probability

import React, { useState } from 'react';
import { SensorFusionResult, DisasterMode } from '../../types/simulation';
import { Cpu, Info, ChevronDown, ChevronUp, CheckCircle, AlertCircle } from 'lucide-react';

interface SensorFusionCardProps {
  fusionResult: SensorFusionResult | null;
  mode: DisasterMode;
}

export const SensorFusionCard: React.FC<SensorFusionCardProps> = ({ fusionResult, mode }) => {
  const [showFormulaDetails, setShowFormulaDetails] = useState<boolean>(false);

  if (!fusionResult) {
    return (
      <div className="bg-command-surface rounded-sm border border-command-border p-4 shadow-none text-center text-gray-400 font-mono text-xs">
        No active sensor fusion telemetry available.
      </div>
    );
  }

  const prob = fusionResult.fusedProbability;
  const isHigh = prob >= 70;
  const isVerify = prob >= 40 && prob < 70;

  const statusBadgeColor = isHigh
    ? 'bg-red-950 text-red-300 border-red-700/60'
    : isVerify
    ? 'bg-amber-950 text-amber-300 border-amber-700/60'
    : 'bg-emerald-950 text-emerald-300 border-emerald-700/60';

  const statusText = isHigh
    ? 'HIGH PROBABILITY'
    : isVerify
    ? 'VERIFY / INCONCLUSIVE'
    : 'LOW EVIDENCE';

  const probColor = isHigh ? 'text-red-400' : isVerify ? 'text-amber-400' : 'text-emerald-400';
  const progressBg = isHigh ? 'bg-red-500' : isVerify ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="bg-command-surface rounded-sm border border-command-border p-3.5 shadow-none flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-rescue-orange" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            AI Multi-Sensor Fusion Engine
          </h3>
        </div>
        <span className={`text-[11px] font-mono px-2 py-0.5 rounded font-bold border ${statusBadgeColor}`}>
          {statusText}
        </span>
      </div>

      {/* Main Fused Probability Display */}
      <div className="flex items-center justify-between bg-command-surfaceLight/90 p-3 rounded-sm border border-command-border">
        <div>
          <div className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">
            Simulated Survivor Probability
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-3xl font-extrabold font-mono tracking-tight ${probColor}`}>
              {prob}%
            </span>
            <span className="text-xs font-mono text-gray-400">
              Confidence Score
            </span>
          </div>
        </div>

        <div className="w-32 flex flex-col space-y-1">
          <div className="w-full bg-command-surfaceLight h-2.5 rounded-sm overflow-hidden border border-command-border">
            <div
              className={`h-full rounded-sm transition-all duration-500 ${progressBg}`}
              style={{ width: `${prob}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-gray-400">
            <span>0%</span>
            <span>40% Verify</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Contributing Modalities Breakdown */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-[11px] font-mono text-gray-400 font-semibold">
          <span>EVIDENCE CONTRIBUTION BREAKDOWN</span>
          <span className="text-[11px] text-gray-400">Weight × Score</span>
        </div>

        {/* Thermal */}
        <div className="space-y-0.5">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-rose-300">Thermal Infrared (FLIR)</span>
            <span className="text-gray-300 font-bold">+{fusionResult.contributions.thermal}%</span>
          </div>
          <div className="w-full bg-command-surfaceLight h-1.5 rounded-sm overflow-hidden">
            <div
              className="bg-rose-500 h-full rounded-sm"
              style={{ width: `${Math.min(100, (fusionResult.contributions.thermal / 35) * 100)}%` }}
            />
          </div>
        </div>

        {/* Audio */}
        <div className="space-y-0.5">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-amber-300">Acoustic Harmonics / Knocking</span>
            <span className="text-gray-300 font-bold">+{fusionResult.contributions.audio}%</span>
          </div>
          <div className="w-full bg-command-surfaceLight h-1.5 rounded-sm overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-sm"
              style={{ width: `${Math.min(100, (fusionResult.contributions.audio / 30) * 100)}%` }}
            />
          </div>
        </div>

        {/* CO2 */}
        <div className="space-y-0.5">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-emerald-300">CO2 Gas Delta (Auxiliary)</span>
            <span className="text-gray-300 font-bold">+{fusionResult.contributions.co2}%</span>
          </div>
          <div className="w-full bg-command-surfaceLight h-1.5 rounded-sm overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-sm"
              style={{ width: `${Math.min(100, (fusionResult.contributions.co2 / 25) * 100)}%` }}
            />
          </div>
        </div>

        {/* Spatial LiDAR */}
        <div className="space-y-0.5">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-rescue-orange">Spatial / Micro-Doppler</span>
            <span className="text-gray-300 font-bold">+{fusionResult.contributions.spatial}%</span>
          </div>
          <div className="w-full bg-command-surfaceLight h-1.5 rounded-sm overflow-hidden">
            <div
              className="bg-rescue-orange h-full rounded-sm"
              style={{ width: `${Math.min(100, (fusionResult.contributions.spatial / 25) * 100)}%` }}
            />
          </div>
        </div>

        {/* Optical Camera */}
        <div className="space-y-0.5">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-teal-300">Optical Camera (Visual)</span>
            <span className="text-gray-300 font-bold">+{fusionResult.contributions.optical}%</span>
          </div>
          <div className="w-full bg-command-surfaceLight h-1.5 rounded-sm overflow-hidden">
            <div
              className="bg-teal-400 h-full rounded-sm"
              style={{ width: `${Math.min(100, (fusionResult.contributions.optical / 25) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Synergy Bonus or Penalty */}
      {fusionResult.synergyBonus !== 0 && (
        <div
          className={`flex items-center justify-between px-2.5 py-1 rounded text-[11px] font-mono ${
            fusionResult.synergyBonus > 0
              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40'
              : 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
          }`}
        >
          <span>
            {fusionResult.synergyBonus > 0
              ? '✓ Multi-Spectral Synergy Corroboration'
              : '⚠ Single-Sensor Isolation Penalty (Decoy Filter)'}
          </span>
          <span className="font-bold">
            {fusionResult.synergyBonus > 0 ? `+${fusionResult.synergyBonus}%` : `${fusionResult.synergyBonus}%`}
          </span>
        </div>
      )}

      {/* Expandable Mathematical Formula */}
      <div className="pt-1">
        <button
          onClick={() => setShowFormulaDetails(!showFormulaDetails)}
          className="w-full flex items-center justify-between text-[11px] font-mono text-gray-400 hover:text-rescue-orange transition-colors"
        >
          <span className="flex items-center space-x-1">
            <Info className="w-3 h-3" />
            <span>View Fusion Equation & Calibrated Weights</span>
          </span>
          {showFormulaDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {showFormulaDetails && (
          <div className="mt-2 p-2.5 rounded bg-command-bg/90 border border-command-border text-[11px] font-mono text-gray-300 space-y-1.5">
            <div className="text-rescue-orange font-bold">
              P_fused = min(100, Σ(w_i × S_i) + SynergyBonus)
            </div>
            <div className="text-gray-400">
              Weights for {mode} Mode:
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              <div>• Thermal: {(fusionResult.weightsUsed.thermal * 100).toFixed(0)}%</div>
              <div>• Audio: {(fusionResult.weightsUsed.audio * 100).toFixed(0)}%</div>
              <div>• CO2 (Delta): {(fusionResult.weightsUsed.co2 * 100).toFixed(0)}%</div>
              <div>• Spatial Doppler: {(fusionResult.weightsUsed.spatial * 100).toFixed(0)}%</div>
              <div>• Optical Camera: {(fusionResult.weightsUsed.optical * 100).toFixed(0)}%</div>
            </div>
          </div>
        )}
      </div>

      {/* Mandatory Prototype Disclaimer */}
      <div className="text-[11px] font-mono text-gray-400 italic text-center pt-1 border-t border-command-border/50">
        Estimated Survivor Probability (Software Proof-of-Concept Model). Not clinically validated.
      </div>
    </div>
  );
};
