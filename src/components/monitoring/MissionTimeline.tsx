// Mission Event Timeline & Audit Log for RES-Q ROVER (Phase 3C)
// Real-time chronological operational event timeline
// Displays 11 structured mission events with probabilities, hazard levels, and timestamps

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { MissionEventLog, MissionEventType } from '../../types/simulation';
import {
  Terminal,
  Clock,
  Compass,
  Crosshair,
  Activity,
  ShieldAlert,
  HelpCircle,
  Flame,
  Play,
  Pause,
  CheckCircle2,
  Scan,
  ChevronRight,
  Radio,
} from 'lucide-react';

interface MissionTimelineProps {
  logs: MissionEventLog[];
  onSelectZone?: (zoneId: string) => void;
}

export const MissionTimeline: React.FC<MissionTimelineProps> = ({ logs, onSelectZone }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'CANDIDATES' | 'HAZARDS' | 'ANOMALIES' | 'SYSTEM'>('ALL');
  const [autoScroll, setAutoScroll] = useState<boolean>(true);

  // Auto-scroll to top of newest events if enabled
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [logs.length, autoScroll]);

  const filteredLogs = useMemo(() => {
    if (filter === 'ALL') return logs;
    if (filter === 'CANDIDATES') {
      return logs.filter(
        l => l.type === 'SURVIVOR_CANDIDATE_IDENTIFIED' || l.type === 'HIGH_PROBABILITY_ZONE'
      );
    }
    if (filter === 'HAZARDS') {
      return logs.filter(l => l.type === 'HIGH_HAZARD');
    }
    if (filter === 'ANOMALIES') {
      return logs.filter(
        l => l.type === 'SENSOR_ANOMALY' || l.type === 'UNRESOLVED_ANOMALY' || l.type === 'DEEP_SCAN_STARTED'
      );
    }
    if (filter === 'SYSTEM') {
      return logs.filter(
        l =>
          l.type === 'MISSION_STARTED' ||
          l.type === 'MISSION_PAUSED' ||
          l.type === 'MISSION_RESUMED' ||
          l.type === 'MISSION_COMPLETED' ||
          l.type === 'ZONE_ENTERED'
      );
    }
    return logs;
  }, [logs, filter]);

  const getEventBadge = (type: MissionEventType) => {
    switch (type) {
      case 'SURVIVOR_CANDIDATE_IDENTIFIED':
        return {
          label: 'SURVIVOR CANDIDATE',
          border: 'border-purple-500/60 bg-purple-950/40 text-purple-200',
          accent: 'text-purple-300',
          icon: <ShieldAlert className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
        };
      case 'HIGH_PROBABILITY_ZONE':
        return {
          label: 'HIGH-PROB ZONE',
          border: 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200',
          accent: 'text-emerald-300',
          icon: <Crosshair className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
        };
      case 'DEEP_SCAN_STARTED':
        return {
          label: 'DEEP SCAN',
          border: 'border-violet-500/60 bg-violet-950/40 text-violet-200',
          accent: 'text-violet-300',
          icon: <Scan className="w-3.5 h-3.5 text-violet-400 shrink-0 animate-pulse" />,
        };
      case 'UNRESOLVED_ANOMALY':
        return {
          label: 'UNRESOLVED',
          border: 'border-amber-500/60 bg-amber-950/40 text-amber-200',
          accent: 'text-amber-300',
          icon: <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
        };
      case 'HIGH_HAZARD':
        return {
          label: 'HIGH HAZARD',
          border: 'border-rose-600/60 bg-rose-950/40 text-rose-200',
          accent: 'text-rose-300',
          icon: <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
        };
      case 'SENSOR_ANOMALY':
        return {
          label: 'SENSOR ANOMALY',
          border: 'border-orange-500/60 bg-orange-950/40 text-orange-200',
          accent: 'text-orange-300',
          icon: <Activity className="w-3.5 h-3.5 text-orange-400 shrink-0" />,
        };
      case 'ZONE_ENTERED':
        return {
          label: 'ZONE ENTERED',
          border: 'border-sky-600/60 bg-sky-950/40 text-sky-200',
          accent: 'text-sky-300',
          icon: <Compass className="w-3.5 h-3.5 text-sky-400 shrink-0" />,
        };
      case 'MISSION_STARTED':
        return {
          label: 'MISSION STARTED',
          border: 'border-cyan-500/60 bg-cyan-950/40 text-cyan-200',
          accent: 'text-cyan-300',
          icon: <Play className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
        };
      case 'MISSION_RESUMED':
        return {
          label: 'MISSION RESUMED',
          border: 'border-teal-500/60 bg-teal-950/40 text-teal-200',
          accent: 'text-teal-300',
          icon: <Play className="w-3.5 h-3.5 text-teal-400 shrink-0" />,
        };
      case 'MISSION_PAUSED':
        return {
          label: 'MISSION PAUSED',
          border: 'border-slate-600 bg-slate-900 text-slate-300',
          accent: 'text-slate-300',
          icon: <Pause className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
        };
      case 'MISSION_COMPLETED':
        return {
          label: 'MISSION COMPLETED',
          border: 'border-cyan-400/80 bg-cyan-950/60 text-cyan-100',
          accent: 'text-cyan-200',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
        };
      default:
        return {
          label: String(type),
          border: 'border-slate-700 bg-slate-900 text-gray-300',
          accent: 'text-gray-300',
          icon: <Radio className="w-3.5 h-3.5 text-gray-400 shrink-0" />,
        };
    }
  };

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3 shadow-xl flex flex-col h-full min-h-[220px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-1.5 mb-2">
        <div className="flex items-center space-x-2">
          <Terminal className="w-3.5 h-3.5 text-cyan-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            MISSION TIMELINE [{logs.length}]
          </h3>
        </div>

        {/* Category Filters */}
        <div className="flex items-center space-x-1 font-mono text-[9px]">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'ALL'
                ? 'bg-slate-700 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            ALL
          </button>
          <button
            onClick={() => setFilter('CANDIDATES')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'CANDIDATES'
                ? 'bg-purple-900/80 text-purple-200 font-bold border border-purple-700'
                : 'text-gray-400 hover:text-purple-300'
            }`}
          >
            CANDIDATE
          </button>
          <button
            onClick={() => setFilter('HAZARDS')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'HAZARDS'
                ? 'bg-rose-900/80 text-rose-200 font-bold border border-rose-700'
                : 'text-gray-400 hover:text-rose-300'
            }`}
          >
            HAZARDS
          </button>
          <button
            onClick={() => setFilter('ANOMALIES')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'ANOMALIES'
                ? 'bg-amber-900/80 text-amber-200 font-bold border border-amber-700'
                : 'text-gray-400 hover:text-amber-300'
            }`}
          >
            ANOMALIES
          </button>
          <button
            onClick={() => setFilter('SYSTEM')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'SYSTEM'
                ? 'bg-sky-900/80 text-sky-200 font-bold border border-sky-700'
                : 'text-gray-400 hover:text-sky-300'
            }`}
          >
            SYSTEM
          </button>
        </div>
      </div>

      {/* Chronological Event Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-6">
            <span className="text-xs">No mission events matching filter.</span>
            <span className="text-[10px] text-gray-600 mt-0.5">
              Start simulation to begin real-time telemetry streaming.
            </span>
          </div>
        ) : (
          filteredLogs.map(log => {
            const badge = getEventBadge(log.type as MissionEventType);
            return (
              <div
                key={log.id}
                className="flex flex-col p-1.5 rounded-lg border border-slate-800/80 hover:border-slate-700 bg-slate-900/30 hover:bg-slate-900/60 transition-colors"
              >
                {/* Event Header Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    {badge.icon}
                    <span
                      className={`px-1.5 py-0.2 rounded text-[8.5px] font-bold border uppercase tracking-wider shrink-0 ${badge.border}`}
                    >
                      {badge.label}
                    </span>
                    {log.zoneId && (
                      <button
                        onClick={() => onSelectZone && onSelectZone(log.zoneId!)}
                        className="px-1.5 py-0.2 rounded font-bold text-[9.5px] bg-cyan-950 text-cyan-300 border border-cyan-800 hover:bg-cyan-900/80 transition shrink-0"
                        title={`Click to inspect Zone ${log.zoneId}`}
                      >
                        {log.zoneId}
                      </button>
                    )}
                    <span className="text-gray-200 font-semibold text-[10.5px] truncate">
                      {log.message}
                    </span>
                  </div>

                  {/* Badges: Probability / Hazard / Time */}
                  <div className="flex items-center space-x-1 shrink-0 ml-1">
                    {log.probability !== undefined && (
                      <span className="px-1.5 py-0.2 rounded font-bold text-[9px] bg-slate-800 text-cyan-300 border border-slate-700">
                        {log.probability}% PROB
                      </span>
                    )}
                    {log.hazardScore !== undefined && (
                      <span className="px-1.5 py-0.2 rounded font-bold text-[9px] bg-rose-950 text-rose-300 border border-rose-800">
                        {log.hazardScore}/100 {log.hazardType ? log.hazardType.slice(0, 4).toUpperCase() : 'HAZ'}
                      </span>
                    )}
                    <span className="text-[9px] text-gray-500 font-mono flex items-center space-x-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      <span>T+{log.relativeSeconds}s</span>
                    </span>
                  </div>
                </div>

                {/* Event Detail Description */}
                {log.detail && (
                  <p className="text-[9.5px] text-gray-400 mt-0.5 pl-5 line-clamp-1">
                    {log.detail}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Disclaimer */}
      <div className="border-t border-command-border pt-1 mt-1 flex items-center justify-between text-[9px] text-gray-500 font-mono">
        <span className="text-cyan-400/80 font-medium truncate">
          * Simulated AI proof-of-concept — not real survivor confirmation.
        </span>
        <span className="text-gray-500 shrink-0 ml-1">
          {filteredLogs.length} / {logs.length} EVENTS
        </span>
      </div>
    </div>
  );
};
