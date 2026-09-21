// Unresolved Zone Revisit Queue Card for RES-Q ROVER
// Displays sectors held in memory for tactical multi-angle reassessment

import React from 'react';
import { revisitQueueManager } from '../../ai/revisitQueue';
import { Clock, RotateCcw, AlertCircle } from 'lucide-react';

interface RevisitQueueCardProps {
  onSelectZone?: (zoneId: string) => void;
}

export const RevisitQueueCard: React.FC<RevisitQueueCardProps> = ({ onSelectZone }) => {
  const queue = revisitQueueManager.getQueue();

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-2.5">
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <RotateCcw className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Unresolved Revisit Queue [{queue.length}]
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
          MEMORY STACK
        </span>
      </div>

      {queue.length === 0 ? (
        <div className="p-3 text-center text-xs font-mono text-gray-500 bg-command-surfaceLight/50 rounded-lg border border-dashed border-command-border">
          Revisit queue empty. All scanned sectors resolved.
        </div>
      ) : (
        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {queue.map(item => (
            <div
              key={item.zoneId}
              onClick={() => onSelectZone?.(item.zoneId)}
              className="p-2 rounded-lg bg-amber-950/20 border border-amber-900/40 hover:border-amber-500/70 transition-all cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold font-mono text-amber-400">
                    Zone {item.zoneId}
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-900/50 text-amber-200">
                    Pass #{item.revisitAttempts + 1} Pending
                  </span>
                </div>
                <div className="text-[10px] font-mono text-gray-400 truncate max-w-[220px]">
                  {item.suspicionNotes}
                </div>
              </div>

              <div className="text-right font-mono">
                <span className="text-xs font-bold text-amber-400 block">
                  {item.initialEstimatedProb}%
                </span>
                <span className="text-[9px] text-gray-500">Inconclusive</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-[9.5px] font-mono text-gray-400 bg-command-bg/80 p-1.5 rounded border border-command-border/40">
        Adaptive search remembers suspicious sectors and automatically returns for multi-angle sensor re-evaluations.
      </div>
    </div>
  );
};
