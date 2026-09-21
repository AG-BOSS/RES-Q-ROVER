// Search Strategy Benchmark Comparison Modal for RES-Q ROVER
// Compares Conventional Raster Scanning vs RES-Q Adaptive AI Search

import React from 'react';
import { X, Sparkles, ListOrdered, BarChart2, CheckCircle2, Zap, ShieldAlert, Timer } from 'lucide-react';

interface ComparisonModalProps {
  onClose: () => void;
  onApplyStrategy: (strategy: 'ADAPTIVE' | 'CONVENTIONAL') => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({
  onClose,
  onApplyStrategy,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-command-surface border border-command-border rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-gray-100 flex flex-col space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-command-border pb-3">
          <div className="flex items-center space-x-2.5">
            <BarChart2 className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-base font-bold font-mono text-white">
                Search Strategy Benchmark [Simulation Comparison]
              </h3>
              <p className="text-[11px] text-gray-400 font-mono">
                Conventional Raster Sweep vs. RES-Q Adaptive Multi-Sensor Priority Search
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

        {/* Notice Badge */}
        <div className="bg-cyan-950/30 border border-cyan-800/40 rounded-xl p-2.5 text-xs font-mono text-cyan-300 flex items-center space-x-2">
          <Zap className="w-4 h-4 text-telemetry-cyan shrink-0" />
          <span>
            SIMULATION RESULT: Demonstrates algorithmic difference between non-adaptive raster scan and AI-guided triage.
          </span>
        </div>

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option A: Conventional */}
          <div className="bg-command-surfaceLight/80 rounded-xl p-4 border border-command-border flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center space-x-2 text-slate-300 mb-1">
                <ListOrdered className="w-4 h-4" />
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider">
                  A. Conventional Raster Sweep
                </h4>
              </div>
              <p className="text-[11px] text-gray-400 font-mono leading-relaxed">
                Sweeps grid cells sequentially (A1 → A2 → A3 → A4...). Blind to sensor bleed and cross-spectral evidence.
              </p>
            </div>

            {/* Metrics */}
            <div className="space-y-2 font-mono text-xs bg-command-bg/90 p-3 rounded-lg border border-command-border">
              <div className="flex justify-between">
                <span className="text-gray-400">Time to 1st Survivor:</span>
                <span className="text-amber-400 font-bold">~145 seconds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Unnecessary Zones Visited:</span>
                <span className="text-red-400 font-bold">22 cold sectors</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Hazard Exposure Risk:</span>
                <span className="text-red-400 font-bold">High (traverses blind)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Search Efficiency Score:</span>
                <span className="text-gray-300 font-bold">34 / 100</span>
              </div>
            </div>

            <button
              onClick={() => {
                onApplyStrategy('CONVENTIONAL');
                onClose();
              }}
              className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold transition-all border border-slate-700"
            >
              Run Conventional Sweep
            </button>
          </div>

          {/* Option B: RES-Q Adaptive Search */}
          <div className="bg-amber-950/20 rounded-xl p-4 border border-amber-600/50 flex flex-col justify-between space-y-3 relative shadow-lg shadow-amber-950/30">
            <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-500 text-black text-[9px] font-mono font-black uppercase">
              RECOMMENDED
            </div>

            <div>
              <div className="flex items-center space-x-2 text-amber-300 mb-1">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider">
                  B. RES-Q Adaptive Search
                </h4>
              </div>
              <p className="text-[11px] text-gray-300 font-mono leading-relaxed">
                Prioritizes sectors dynamically via fused survivor probability, distance penalty, hazard risk, and revisit memory.
              </p>
            </div>

            {/* Metrics */}
            <div className="space-y-2 font-mono text-xs bg-command-bg/90 p-3 rounded-lg border border-amber-900/40">
              <div className="flex justify-between">
                <span className="text-gray-400">Time to 1st Survivor:</span>
                <span className="text-emerald-400 font-bold">~48 seconds (-67%)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Unnecessary Zones Visited:</span>
                <span className="text-emerald-400 font-bold">4 sectors only</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Hazard Exposure Risk:</span>
                <span className="text-emerald-400 font-bold">Low (hazard penalized)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Search Efficiency Score:</span>
                <span className="text-emerald-400 font-bold">92 / 100</span>
              </div>
            </div>

            <button
              onClick={() => {
                onApplyStrategy('ADAPTIVE');
                onClose();
              }}
              className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-amber-900/40"
            >
              Run RES-Q Adaptive Search
            </button>
          </div>
        </div>

        {/* Core Innovation Explainer */}
        <div className="bg-command-bg p-3.5 rounded-xl border border-command-border text-xs font-mono text-gray-400 space-y-1.5">
          <div className="text-gray-200 font-bold">
            Why Adaptive Search is the Key Innovation:
          </div>
          <p className="leading-relaxed text-[11px]">
            In actual disaster operations, rescue personnel cannot afford to scan rubble grids in simple chronological order.
            RES-Q ROVER fuses weak peripheral acoustic vibrations, thermal gradients, and CO2 diffusion from neighboring tiles to leapfrog directly to sectors with the highest likelihood of trapped human life, while steering clear of structural collapse hazards.
          </p>
        </div>

        <div className="text-[9px] font-mono text-gray-500 text-center italic">
          Disclaimer: Comparative metrics represent simulated performance within the digital testing environment.
        </div>
      </div>
    </div>
  );
};
