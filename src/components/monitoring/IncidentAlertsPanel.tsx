// Tactical Incident & Rescue Alerts Panel for RES-Q ROVER (Phase 3A)
// Visualizes high-priority simulated AI discoveries:
// 1. High-probability survivor zones (>= 70%)
// 2. Deep-scanned survivor candidates (>= 75%)
// 3. Unresolved / ambiguous anomalies
// 4. High-hazard sectors

import React, { useState } from 'react';
import { TacticalIncidentAlert } from '../../types/simulation';
import {
  BellRing,
  AlertTriangle,
  Flame,
  HelpCircle,
  Clock,
  ShieldAlert,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface IncidentAlertsPanelProps {
  alerts: TacticalIncidentAlert[];
  onSelectZone?: (zoneId: string) => void;
}

export const IncidentAlertsPanel: React.FC<IncidentAlertsPanelProps> = ({
  alerts,
  onSelectZone,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'CANDIDATES' | 'UNRESOLVED' | 'HAZARDS'>('ALL');

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'CANDIDATES') {
      return alert.type === 'DEEP_SCANNED_CANDIDATE' || alert.type === 'HIGH_PROBABILITY_SURVIVOR';
    }
    if (filter === 'UNRESOLVED') {
      return alert.type === 'UNRESOLVED_ANOMALY';
    }
    if (filter === 'HAZARDS') {
      return alert.type === 'HIGH_HAZARD_SECTOR';
    }
    return true;
  });

  const getAlertStyle = (type: TacticalIncidentAlert['type']) => {
    switch (type) {
      case 'DEEP_SCANNED_CANDIDATE':
        return {
          border: 'border-purple-500/50 hover:border-purple-400 bg-purple-950/30',
          badge: 'bg-purple-900/80 text-purple-200 border-purple-600/80',
          icon: <ShieldAlert className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
          accentText: 'text-purple-300',
        };
      case 'HIGH_PROBABILITY_SURVIVOR':
        return {
          border: 'border-emerald-500/50 hover:border-emerald-400 bg-emerald-950/20',
          badge: 'bg-emerald-900/80 text-emerald-200 border-emerald-600/80',
          icon: <BellRing className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
          accentText: 'text-emerald-300',
        };
      case 'UNRESOLVED_ANOMALY':
        return {
          border: 'border-amber-500/50 hover:border-amber-400 bg-amber-950/25',
          badge: 'bg-amber-900/80 text-amber-200 border-amber-600/80',
          icon: <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
          accentText: 'text-amber-300',
        };
      case 'HIGH_HAZARD_SECTOR':
        return {
          border: 'border-rose-600/60 hover:border-rose-400 bg-rose-950/30',
          badge: 'bg-rose-900/80 text-rose-200 border-rose-600/80',
          icon: <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
          accentText: 'text-rose-300',
        };
      default:
        return {
          border: 'border-command-border hover:border-gray-500 bg-slate-900/30',
          badge: 'bg-slate-800 text-gray-300 border-slate-700',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-gray-400 shrink-0" />,
          accentText: 'text-gray-300',
        };
    }
  };

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3 shadow-xl flex flex-col h-full min-h-[220px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-1.5 mb-2">
        <div className="flex items-center space-x-2">
          <BellRing className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            ALERTS / INCIDENTS [{alerts.length}]
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1 font-mono text-[9px]">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'ALL'
                ? 'bg-slate-700 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            ALL ({alerts.length})
          </button>
          <button
            onClick={() => setFilter('CANDIDATES')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'CANDIDATES'
                ? 'bg-purple-900/80 text-purple-200 font-bold border border-purple-700'
                : 'text-gray-400 hover:text-purple-300'
            }`}
          >
            CANDIDATES
          </button>
          <button
            onClick={() => setFilter('UNRESOLVED')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'UNRESOLVED'
                ? 'bg-amber-900/80 text-amber-200 font-bold border border-amber-700'
                : 'text-gray-400 hover:text-amber-300'
            }`}
          >
            UNRESOLVED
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
        </div>
      </div>

      {/* Alerts Scrollable Container */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
        {filteredAlerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-4">
            <span className="text-xs">No tactical alerts matching filter.</span>
            <span className="text-[10px] text-gray-600 mt-0.5">
              Rover is actively monitoring simulated environmental signatures.
            </span>
          </div>
        ) : (
          filteredAlerts.map(alert => {
            const style = getAlertStyle(alert.type);
            return (
              <div
                key={alert.id}
                onClick={() => onSelectZone && onSelectZone(alert.zoneId)}
                className={`flex flex-col p-1.5 rounded-lg border transition cursor-pointer ${style.border}`}
                title={`Click to inspect Zone ${alert.zoneId}`}
              >
                {/* Alert Title Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    {style.icon}
                    <span className="px-1.5 py-0.2 rounded font-bold text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 shrink-0">
                      {alert.zoneId}
                    </span>
                    <span className={`font-semibold text-[11px] truncate ${style.accentText}`}>
                      {alert.title}
                    </span>
                  </div>

                  {/* Status / Probability Badge */}
                  <div className="flex items-center space-x-1 shrink-0 ml-1">
                    {alert.finalProbability !== undefined && (
                      <span className="px-1 py-0.2 rounded font-bold text-[9.5px] bg-slate-800 text-cyan-300 border border-slate-700">
                        {alert.finalProbability}% PROB
                      </span>
                    )}
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold border uppercase tracking-wider ${style.badge}`}
                    >
                      {alert.status}
                    </span>
                  </div>
                </div>

                {/* Subtitle / Details */}
                {alert.detail && (
                  <p className="text-[10px] text-gray-400 mt-1 line-clamp-1 pl-5">
                    {alert.detail}
                  </p>
                )}

                {/* Meta footer */}
                <div className="flex items-center justify-between text-[9px] text-gray-500 mt-1 pl-5">
                  <div className="flex items-center space-x-2">
                    {alert.confidence && (
                      <span>CONFIDENCE: <strong className="text-gray-300">{alert.confidence}</strong></span>
                    )}
                    {alert.hazardSeverity && alert.hazardType && (
                      <span className="text-rose-400/90 font-semibold">
                        HAZARD: {alert.hazardType.toUpperCase()} ({alert.hazardSeverity})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-2.5 h-2.5 text-gray-500" />
                    <span>{alert.timestamp} (T+{alert.relativeSeconds}s)</span>
                    <ChevronRight className="w-3 h-3 text-gray-600" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Mandatory Regulatory & Proof-of-concept Disclaimer */}
      <div className="border-t border-command-border pt-1 mt-1 flex items-center justify-between text-[9px] text-gray-500 font-mono">
        <span className="text-amber-500/80 font-medium truncate">
          * Simulated AI proof-of-concept — not real survivor confirmation.
        </span>
        <span className="text-gray-500 shrink-0 ml-1">
          {filteredAlerts.length} / {alerts.length} SHOWN
        </span>
      </div>
    </div>
  );
};
