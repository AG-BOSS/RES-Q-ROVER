// RES-Q ROVER mission strip: identity plate, disaster-mode switch,
// rover state stamp, battery/signal, About and audio.

import React from 'react';
import { DisasterMode, RoverState } from '../../types/simulation';
import { Wifi, Waves, Mountain, BatteryCharging, Volume2, VolumeX, Info } from 'lucide-react';

interface TopHeaderProps {
  mode: DisasterMode;
  state: RoverState;
  batteryPct: number;
  signalPct: number;
  onModeChange: (newMode: DisasterMode) => void;
  isAudioMuted?: boolean;
  onToggleAudio?: () => void;
  onAbout?: () => void;
}

const STATE_LABEL: Partial<Record<RoverState, string>> = {
  IDLE: 'READY',
  SEARCHING: 'SEARCHING',
  DEEP_SCAN: 'DEEP SCAN',
  PAUSED: 'PAUSED',
  COMPLETE: 'MISSION COMPLETE',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  mode,
  state,
  batteryPct,
  signalPct,
  onModeChange,
  isAudioMuted,
  onToggleAudio,
  onAbout,
}) => {
  const stateLabel = STATE_LABEL[state] ?? state;
  const stateStyle =
    state === 'SEARCHING'
      ? 'bg-rescue-orange text-black border-rescue-orange'
      : state === 'DEEP_SCAN'
        ? 'bg-rescue-yellow text-black border-rescue-yellow'
        : state === 'COMPLETE'
          ? 'bg-emerald-700 text-white border-emerald-500'
          : state === 'PAUSED'
            ? 'bg-transparent text-rescue-yellow border-rescue-yellow'
            : 'bg-transparent text-paper border-command-borderHighlight';

  return (
    <header className="bg-command-surface border-b-2 border-command-border">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2 sm:px-4">
        {/* Identity plate */}
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center bg-rescue-orange"
            style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)' }}
          >
            {/* Top-down rover mark: tracks + chassis + sensor dome */}
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
              <rect x="3" y="4" width="18" height="3" fill="#171310" />
              <rect x="3" y="17" width="18" height="3" fill="#171310" />
              <rect x="6" y="8" width="12" height="8" fill="#171310" />
              <circle cx="12" cy="12" r="2.4" fill="#f0ead8" />
              <rect x="18" y="11" width="3" height="2" fill="#f0ead8" />
            </svg>
          </div>
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h1 className="font-display text-[28px] font-bold uppercase leading-none tracking-wide text-paper">
                RES-Q Rover
              </h1>
              <span className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-rescue-orange">
                Rescue Operations Board
              </span>
            </div>
            <p className="text-[13px] leading-tight text-gray-300">
              Find survivors where rescuers cannot safely enter.
            </p>
          </div>
        </div>

        {/* Disaster mode switch */}
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Disaster scenario"
            className="flex border border-command-border bg-command-bg p-0.5"
          >
            <button
              onClick={() => onModeChange('EARTHQUAKE')}
              aria-pressed={mode === 'EARTHQUAKE'}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-display text-base font-semibold uppercase tracking-wider transition-colors ${
                mode === 'EARTHQUAKE'
                  ? 'bg-rescue-orange text-black'
                  : 'text-gray-300 hover:text-paper'
              }`}
            >
              <Mountain className="h-4 w-4" />
              Earthquake
            </button>
            <button
              onClick={() => onModeChange('FLOOD')}
              aria-pressed={mode === 'FLOOD'}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-display text-base font-semibold uppercase tracking-wider transition-colors ${
                mode === 'FLOOD' ? 'bg-teal-600 text-white' : 'text-gray-300 hover:text-paper'
              }`}
            >
              <Waves className="h-4 w-4" />
              Flood
            </button>
          </div>

          {/* Rover state stamp */}
          <span
            className={`hidden border px-2.5 py-1 font-display text-base font-bold uppercase tracking-widest sm:inline-block ${stateStyle}`}
          >
            {stateLabel}
          </span>
        </div>

        {/* Battery / signal / about / audio */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-3 border border-command-border bg-command-bg px-3 py-1.5 font-mono text-[13px] lg:flex">
            <span className="flex items-center gap-1.5 text-gray-300">
              <BatteryCharging className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span className="sr-only">Battery</span>
              {batteryPct}%
            </span>
            <span aria-hidden="true" className="text-command-borderHighlight">|</span>
            <span className="flex items-center gap-1.5 text-gray-300">
              <Wifi className="h-4 w-4 text-rescue-yellow" aria-hidden="true" />
              <span className="sr-only">Signal</span>
              {signalPct}%
            </span>
          </div>

          {onAbout && (
            <button
              onClick={onAbout}
              className="flex items-center gap-1.5 border border-command-border bg-command-surfaceLight px-3 py-1.5 font-display text-base font-semibold uppercase tracking-wider text-paper transition-colors hover:border-rescue-orange hover:text-rescue-orange"
            >
              <Info className="h-4 w-4" />
              About
            </button>
          )}

          {onToggleAudio && (
            <button
              onClick={onToggleAudio}
              aria-label={isAudioMuted ? 'Unmute audio' : 'Mute audio'}
              title={isAudioMuted ? 'Unmute audio' : 'Mute audio'}
              className="border border-command-border bg-command-surfaceLight p-2 text-gray-300 transition-colors hover:border-rescue-orange hover:text-paper"
            >
              {isAudioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="h-1 bg-rescue-orange" />
    </header>
  );
};
