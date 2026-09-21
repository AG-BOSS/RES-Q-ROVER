// Survivor Candidates List Card for RES-Q ROVER
// Tracks all detected victims with triage priority and coordinates

import React from 'react';
import { SurvivorAlertData } from '../../types/simulation';
import { HeartPulse, CheckCircle2, AlertOctagon, MapPin } from 'lucide-react';

interface SurvivorListCardProps {
  survivors: SurvivorAlertData[];
  onSelectSurvivorZone?: (zoneId: string) => void;
}

export const SurvivorListCard: React.FC<SurvivorListCardProps> = ({
  survivors,
  onSelectSurvivorZone,
}) => {
  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-2.5">
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <HeartPulse className="w-4 h-4 text-red-500 animate-pulse" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Survivor Candidates [{survivors.length}]
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
          TRIAGE DIRECTORY
        </span>
      </div>

      {survivors.length === 0 ? (
        <div className="p-4 text-center text-xs font-mono text-gray-500 bg-command-surfaceLight/50 rounded-lg border border-dashed border-command-border">
          No survivor candidates detected yet. Scanning disaster sectors...
        </div>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {survivors.map(surv => (
            <div
              key={surv.alertId}
              onClick={() => onSelectSurvivorZone?.(surv.zoneId)}
              className="p-2.5 rounded-lg bg-red-950/20 border border-red-900/40 hover:border-red-500/70 transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold font-mono text-red-400">
                    {surv.survivorId}
                  </span>
                  <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded bg-red-900/60 text-red-200">
                    Zone {surv.zoneId}
                  </span>
                  <span
                    className={`text-[9px] font-mono px-1.5 rounded font-semibold ${
                      surv.triagePriority === 'IMMEDIATE'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}
                  >
                    {surv.triagePriority}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-gray-400 truncate max-w-[200px]">
                  {surv.evidenceBreakdown.join(' • ')}
                </div>
              </div>

              <div className="text-right">
                <span className="text-sm font-extrabold font-mono text-red-400 block">
                  {surv.estimatedProbability}%
                </span>
                <span className="text-[9px] font-mono text-gray-400">
                  Candidate
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
