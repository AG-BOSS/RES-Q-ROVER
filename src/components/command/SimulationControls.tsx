// Tactical Simulation Controls for RES-Q ROVER (Phase 1)
// Start, Pause, Step, Reset, Speed Multipliers (0.5x, 1x, 2x, 4x), and Live Mission Clock

import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  StepForward,
  Clock,
} from 'lucide-react';

interface SimulationControlsProps {
  isPaused: boolean;
  simulationSpeed: number;
  elapsedSeconds: number;
  onStart: () => void;
  onPause: () => void;
  onStep?: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  isPaused,
  simulationSpeed,
  elapsedSeconds,
  onStart,
  onPause,
  onStep,
  onReset,
  onSpeedChange,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const speeds = [0.5, 1.0, 2.0, 4.0];

  return (
    <div className="bg-command-surface rounded-xl border border-command-border px-4 py-2.5 shadow-xl flex flex-wrap items-center justify-between gap-3">
      {/* Play / Pause / Step / Reset Buttons */}
      <div className="flex items-center space-x-2">
        {isPaused ? (
          <button
            onClick={onStart}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs shadow-lg shadow-emerald-900/40 transition-all active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>START MISSION</span>
          </button>
        ) : (
          <button
            onClick={onPause}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-mono font-bold text-xs shadow-lg shadow-amber-900/40 transition-all active:scale-95"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>PAUSE MISSION</span>
          </button>
        )}

        {onStep && (
          <button
            onClick={onStep}
            disabled={!isPaused}
            className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-command-surfaceLight border border-command-border hover:bg-command-border disabled:opacity-40 disabled:cursor-not-allowed text-gray-300 font-mono text-xs transition-colors"
            title="Step Forward 1 Tick (when paused)"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>STEP</span>
          </button>
        )}

        <button
          onClick={onReset}
          className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-command-surfaceLight border border-command-border hover:bg-command-border text-gray-300 font-mono text-xs transition-colors"
          title="Reset Simulation to Origin A1"
        >
          <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
          <span>RESET</span>
        </button>
      </div>

      {/* Speed Multipliers & Mission Timer */}
      <div className="flex items-center space-x-4">
        {/* Speed Controls: 0.5x, 1x, 2x, 4x */}
        <div className="flex items-center space-x-1 bg-command-bg p-1 rounded-lg border border-command-border">
          <span className="text-[10px] font-mono text-gray-400 px-1.5 flex items-center space-x-1">
            <FastForward className="w-3 h-3 text-telemetry-cyan" />
            <span>SPEED:</span>
          </span>
          {speeds.map(sp => (
            <button
              key={sp}
              onClick={() => onSpeedChange(sp)}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-colors ${
                simulationSpeed === sp
                  ? 'bg-telemetry-cyan text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>

        {/* Live Mission Clock */}
        <div className="flex items-center space-x-2 bg-command-bg px-3 py-1.5 rounded-lg border border-command-border">
          <Clock className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-[10px] font-mono text-gray-400">ELAPSED:</span>
          <span className="text-xs font-mono font-bold text-white tracking-widest">
            {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>
    </div>
  );
};
