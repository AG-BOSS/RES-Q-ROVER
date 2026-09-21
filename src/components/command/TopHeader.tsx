// Tactical Command Center Top Header for RES-Q ROVER (Phase 1)

import React from 'react';
import { DisasterMode, RoverState } from '../../types/simulation';
import {
  Radio,
  Wifi,
  Waves,
  Mountain,
  BatteryCharging,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface TopHeaderProps {
  mode: DisasterMode;
  state: RoverState;
  batteryPct: number;
  signalPct: number;
  onModeChange: (newMode: DisasterMode) => void;
  isAudioMuted?: boolean;
  onToggleAudio?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  mode,
  state,
  batteryPct,
  signalPct,
  onModeChange,
  isAudioMuted,
  onToggleAudio,
}) => {
  const getStateBadge = (st: RoverState) => {
    switch (st) {
      case 'SEARCHING':
        return 'bg-emerald-950 text-emerald-300 border-emerald-600 animate-pulse';
      case 'DEEP_SCAN':
        return 'bg-purple-950 text-purple-300 border-purple-600 animate-pulse';
      case 'PAUSED':
        return 'bg-amber-950 text-amber-300 border-amber-600';
      case 'COMPLETE':
        return 'bg-cyan-950 text-cyan-300 border-cyan-600';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <header className="bg-command-surface border-b border-command-border px-4 py-2.5 shadow-xl flex items-center justify-between">
      {/* Project Branding */}
      <div className="flex items-center space-x-3.5">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg border border-cyan-400/40">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-extrabold tracking-wider font-mono text-white">
              RES-Q ROVER
            </h1>
            <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-800/60 font-semibold">
              AI TACTICAL COMMAND
            </span>
          </div>
          <p className="text-[11px] text-gray-400 font-medium">
            Tactical Disaster Search &amp; Rescue • <span className="text-cyan-400 font-mono italic">Sense Beyond Sight</span>
          </p>
        </div>
      </div>

      {/* Center: Disaster Mode Selector Switch */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center bg-command-bg p-1 rounded-xl border border-command-border">
          <button
            onClick={() => onModeChange('EARTHQUAKE')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              mode === 'EARTHQUAKE'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-900/40 border border-amber-400/30'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Mountain className="w-3.5 h-3.5" />
            <span>EARTHQUAKE</span>
          </button>
          <button
            onClick={() => onModeChange('FLOOD')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              mode === 'FLOOD'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 border border-blue-400/30'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>FLOOD</span>
          </button>
        </div>

        {/* Rover State Badge */}
        <div
          className={`hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold uppercase transition-all ${getStateBadge(
            state
          )}`}
        >
          <span className="w-2 h-2 rounded-full bg-current"></span>
          <span>ROVER: {state}</span>
        </div>
      </div>

      {/* Right Controls: Battery, Signal, Audio Mute */}
      <div className="flex items-center space-x-3">
        <div className="hidden lg:flex items-center space-x-3 text-xs font-mono bg-command-bg px-3 py-1.5 rounded-lg border border-command-border">
          <div className="flex items-center space-x-1.5 text-gray-400">
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-gray-200 font-semibold">{batteryPct}%</span>
          </div>
          <span className="text-gray-600">|</span>
          <div className="flex items-center space-x-1.5 text-gray-400">
            <Wifi className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-gray-200 font-semibold">{signalPct}%</span>
          </div>
        </div>

        {onToggleAudio && (
          <button
            onClick={onToggleAudio}
            className="p-2 rounded-lg bg-command-surfaceLight border border-command-border hover:bg-command-border text-gray-400 hover:text-white transition-colors"
            title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isAudioMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            )}
          </button>
        )}
      </div>
    </header>
  );
};
