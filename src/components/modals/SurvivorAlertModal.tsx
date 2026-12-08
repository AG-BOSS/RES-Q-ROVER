// Emergency Survivor Dispatch Alert Modal for RES-Q ROVER
// Triggers prominently when high-confidence survivor candidates are identified

import React from 'react';
import { SurvivorAlertData } from '../../types/simulation';
import { HeartHandshake, CheckCircle2, Siren } from 'lucide-react';

interface SurvivorAlertModalProps {
  alert: SurvivorAlertData | null;
  onAcknowledge: () => void;
}

export const SurvivorAlertModal: React.FC<SurvivorAlertModalProps> = ({ alert, onAcknowledge }) => {
  if (!alert) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80  animate-fade-in">
      <div className="ops-panel border-2 border-rescue-red max-w-lg w-full p-6 shadow-none alert-flashing text-gray-100 flex flex-col space-y-4 relative overflow-hidden">
        {/* Top Emergency Banner */}
        <div className="flex items-center space-x-3 text-red-500">
          <Siren className="w-8 h-8 animate-bounce" />
          <div>
            <div className="text-xs font-mono font-extrabold uppercase tracking-widest text-red-400">
              Survivor candidate — rescue triage alert
            </div>
            <h2 className="text-xl font-black font-mono tracking-tight text-white">
              Candidate sector {alert.zoneId} — send human rescuers to verify
            </h2>
          </div>
        </div>

        {/* Core Metrics Card */}
        <div className="grid grid-cols-3 gap-3 bg-command-surfaceLight p-3.5 rounded-sm border border-red-900/60 text-center font-mono">
          <div className="p-2 rounded bg-black/40 border border-command-border">
            <span className="text-[11px] text-gray-400 block">ID Reference</span>
            <span className="text-sm font-bold text-gray-200">{alert.survivorId}</span>
          </div>
          <div className="p-2 rounded bg-black/40 border border-command-border">
            <span className="text-[11px] text-gray-400 block">Estimated probability</span>
            <span className="text-base font-extrabold text-red-400">{alert.estimatedProbability}%</span>
          </div>
          <div className="p-2 rounded bg-black/40 border border-command-border">
            <span className="text-[11px] text-gray-400 block">Hazard Level</span>
            <span
              className={`text-sm font-bold ${
                alert.hazardLevel === 'HIGH'
                  ? 'text-red-400'
                  : alert.hazardLevel === 'MEDIUM'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {alert.hazardLevel}
            </span>
          </div>
        </div>

        {/* Evidence Verification Details */}
        <div className="space-y-2 font-mono text-xs">
          <div className="text-gray-300 font-semibold flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Corroborating sensor evidence:</span>
          </div>
          <div className="bg-command-bg/90 p-3 rounded-sm border border-command-border space-y-1.5">
            {alert.evidenceBreakdown.map((ev, i) => (
              <div key={i} className="flex items-center space-x-2 text-[11px] text-gray-300">
                <span className="w-1.5 h-1.5 rounded-sm bg-rescue-orange" />
                <span>{ev}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Rescue Action */}
        <div className="bg-red-950/40 border border-red-800/60 rounded-sm p-3 font-mono text-xs text-red-200">
          <span className="text-[11px] text-red-400 block font-bold uppercase tracking-wider mb-0.5">
            Recommended next step:
          </span>
          {alert.recommendedAction}
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onAcknowledge}
            className="w-full py-3 rounded-sm bg-rescue-orange hover:bg-rescue-yellow text-black active:scale-98 text-white font-mono font-extrabold text-sm tracking-wider shadow-none shadow-none transition-all flex items-center justify-center space-x-2"
          >
            <HeartHandshake className="w-5 h-5" />
            <span>Acknowledge — keep searching</span>
          </button>
        </div>

        {/* Disclaimer note */}
        <div className="text-[11px] font-mono text-gray-400 text-center">
          Simulated proof-of-concept — a candidate for human verification, not confirmed life signs.
        </div>
      </div>
    </div>
  );
};
