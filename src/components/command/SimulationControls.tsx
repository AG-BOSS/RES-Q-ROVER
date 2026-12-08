// Mission controls strip: Start / Pause / Resume / Step / Reset,
// speed multipliers and the single mission clock (T+).

import React from 'react';
import { RoverState } from '../../types/simulation';
import { Play, Pause, RotateCcw, StepForward, Clock } from 'lucide-react';
import { formatMissionClock } from '../../utils/missionClock';

interface SimulationControlsProps {
  state: RoverState;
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
  state,
  simulationSpeed,
  elapsedSeconds,
  onStart,
  onPause,
  onStep,
  onReset,
  onSpeedChange,
}) => {
  const speeds = [0.5, 1.0, 2.0, 4.0];
  const isRunning = state === 'SEARCHING' || state === 'DEEP_SCAN';
  const startLabel =
    state === 'COMPLETE' ? 'Run again' : state === 'PAUSED' ? 'Resume' : 'Start mission';
  const stepEnabled = state === 'PAUSED';

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-command-border bg-command-bg/95 px-3 py-2 sm:px-4">
      <div className="flex flex-wrap items-center gap-2">
        {isRunning ? (
          <button
            onClick={onPause}
            className="flex items-center gap-1.5 bg-rescue-yellow px-4 py-2 font-display text-lg font-bold uppercase tracking-wider text-black transition-colors hover:bg-paper"
          >
            <Pause className="h-4 w-4 fill-current" />
            Pause
          </button>
        ) : (
          <button
            onClick={onStart}
            className="flex items-center gap-1.5 bg-rescue-orange px-4 py-2 font-display text-lg font-bold uppercase tracking-wider text-black transition-colors hover:bg-rescue-yellow"
          >
            <Play className="h-4 w-4 fill-current" />
            {startLabel}
          </button>
        )}

        {onStep && (
          <button
            onClick={onStep}
            disabled={!stepEnabled}
            title={
              stepEnabled
                ? 'Advance one tick while paused'
                : state === 'IDLE'
                  ? 'Start the mission first, then pause to step tick by tick'
                  : 'Pause the mission to step tick by tick'
            }
            className="flex items-center gap-1 border border-command-border bg-command-surfaceLight px-3 py-2 font-display text-lg font-semibold uppercase tracking-wider text-paper transition-colors enabled:hover:border-rescue-orange disabled:cursor-not-allowed disabled:opacity-40"
          >
            <StepForward className="h-4 w-4" />
            Step
          </button>
        )}

        <button
          onClick={onReset}
          title="Reset mission to sector A1 and clear panel filters"
          className="flex items-center gap-1 border border-command-border bg-command-surfaceLight px-3 py-2 font-display text-lg font-semibold uppercase tracking-wider text-paper transition-colors hover:border-rescue-red hover:text-rescue-red"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>

        {state === 'IDLE' && (
          <span className="text-[13px] text-gray-300">
            Press <strong className="text-paper">Start mission</strong> — the rover picks its
            first sector itself.
          </span>
        )}
        {state === 'COMPLETE' && (
          <span className="text-[13px] text-emerald-300">
            All accessible sectors searched. Run again or switch scenario.
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-label="Simulation speed"
          className="flex items-center gap-0.5 border border-command-border bg-command-surface p-0.5"
        >
          <span className="px-1.5 font-display text-sm font-semibold uppercase tracking-wider text-gray-300">
            Speed
          </span>
          {speeds.map(sp => (
            <button
              key={sp}
              onClick={() => onSpeedChange(sp)}
              aria-pressed={simulationSpeed === sp}
              className={`px-2 py-1 font-mono text-[13px] font-semibold transition-colors ${
                simulationSpeed === sp
                  ? 'bg-rescue-orange text-black'
                  : 'text-gray-300 hover:text-paper'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border border-command-border bg-command-surface px-3 py-1.5">
          <Clock className="h-4 w-4 text-rescue-yellow" aria-hidden="true" />
          <span className="font-display text-sm font-semibold uppercase tracking-wider text-gray-300">
            Mission clock
          </span>
          <span className="font-mono text-base font-semibold tracking-widest text-paper">
            T+{formatMissionClock(elapsedSeconds)}
          </span>
        </div>
      </div>
    </div>
  );
};
