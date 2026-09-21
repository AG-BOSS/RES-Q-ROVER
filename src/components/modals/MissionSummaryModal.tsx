// Mission Summary Performance Report Modal for RES-Q ROVER
// Triggers on mission completion or on-demand summary request

import React from 'react';
import { MissionMetrics, DisasterMode } from '../../types/simulation';
import { Award, CheckCircle2, ShieldCheck, Timer, X, RotateCcw, Download } from 'lucide-react';

interface MissionSummaryModalProps {
  metrics: MissionMetrics;
  mode: DisasterMode;
  onClose: () => void;
  onReset: () => void;
}

export const MissionSummaryModal: React.FC<MissionSummaryModalProps> = ({
  metrics,
  mode,
  onClose,
  onReset,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-command-surface border border-command-border rounded-2xl max-w-xl w-full p-6 shadow-2xl text-gray-100 flex flex-col space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-command-border pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold font-mono text-white">
                MISSION PERFORMANCE REPORT
              </h3>
              <p className="text-[11px] text-gray-400 font-mono">
                Disaster Scenario: {mode} • Status: COMPLETED
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-command-surfaceLight hover:bg-command-border text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Key Metrics Banner */}
        <div className="grid grid-cols-3 gap-3 font-mono text-center">
          <div className="bg-command-surfaceLight p-3 rounded-xl border border-command-border">
            <span className="text-[10px] text-gray-400 block">Search Coverage</span>
            <span className="text-2xl font-black text-emerald-400">
              {metrics.coveragePercentage}%
            </span>
          </div>

          <div className="bg-command-surfaceLight p-3 rounded-xl border border-command-border">
            <span className="text-[10px] text-gray-400 block">Survivor Candidates</span>
            <span className="text-2xl font-black text-red-400">
              {metrics.survivorCandidates ?? metrics.confirmedSurvivors ?? 0}
            </span>
          </div>

          <div className="bg-command-surfaceLight p-3 rounded-xl border border-command-border">
            <span className="text-[10px] text-gray-400 block">Duration</span>
            <span className="text-2xl font-black text-telemetry-cyan">
              {metrics.missionDurationSec}s
            </span>
          </div>
        </div>

        {/* Detailed Metrics Table */}
        <div className="bg-command-bg/90 rounded-xl p-4 border border-command-border space-y-2 font-mono text-xs">
          <div className="flex justify-between py-1 border-b border-command-border/40">
            <span className="text-gray-400">Sectors Explored:</span>
            <span className="text-gray-200 font-bold">{metrics.zonesSearched} / {metrics.totalZones} Zones</span>
          </div>
          <div className="flex justify-between py-1 border-b border-command-border/40">
            <span className="text-gray-400">Deep Scans Performed:</span>
            <span className="text-purple-400 font-bold">{metrics.deepScansExecuted} verifications</span>
          </div>
          <div className="flex justify-between py-1 border-b border-command-border/40">
            <span className="text-gray-400">False Alarms Safely Rejected:</span>
            <span className="text-slate-300 font-bold">{metrics.falseAlarmsRejected} decoys</span>
          </div>
          <div className="flex justify-between py-1 border-b border-command-border/40">
            <span className="text-gray-400">Unresolved Memory Revisits:</span>
            <span className="text-amber-400 font-bold">{metrics.revisitsExecuted} passes</span>
          </div>
          <div className="flex justify-between py-1 border-b border-command-border/40">
            <span className="text-gray-400">Total Distance Travelled:</span>
            <span className="text-cyan-400 font-bold">{metrics.totalDistanceMeters} meters</span>
          </div>
          {metrics.timeToFirstSurvivorSec !== null && (
            <div className="flex justify-between py-1">
              <span className="text-gray-400">Time to First Survivor:</span>
              <span className="text-emerald-400 font-extrabold">{metrics.timeToFirstSurvivorSec} seconds</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3 pt-2">
          <button
            onClick={() => {
              onReset();
              onClose();
            }}
            className="flex-1 py-2.5 rounded-xl bg-command-surfaceLight hover:bg-command-border border border-command-border text-xs font-mono font-bold text-gray-200 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-rose-400" />
            <span>Reset & New Mission</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center justify-center space-x-1.5 shadow-lg shadow-cyan-900/40 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Dismiss Report</span>
          </button>
        </div>

        <div className="text-[9px] font-mono text-gray-500 text-center italic">
          Simulation metrics only. Generated for Hackathon 2026 software proof-of-concept evaluation.
        </div>
      </div>
    </div>
  );
};
