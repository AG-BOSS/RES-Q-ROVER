// Tactical Incident & Rescue Alerts Panel for RES-Q ROVER (Phase 3A)
// Visualizes high-priority simulated AI discoveries:
// 1. High-probability survivor zones (>= 70%)
// 2. Deep-scanned survivor candidates (>= 75%)
// 3. Unresolved / ambiguous anomalies
// 4. High-hazard sectors

import React, { useState } from 'react';
import { TacticalIncidentAlert, RoverState } from '../../types/simulation';
import {
  BellRing,
  AlertTriangle,
  Flame,
  HelpCircle,
  Clock,
  ShieldAlert,
  ChevronRight,
  } from 'lucide-react';

interface IncidentAlertsPanelProps {
  alerts: TacticalIncidentAlert[];
  onSelectZone?: (zoneId: string) => void;
  state: RoverState;
}

export const IncidentAlertsPanel: React.FC<IncidentAlertsPanelProps> = ({
  alerts,
  onSelectZone,
  state,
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
          border: 'border-amber-500/50 hover:border-amber-400 bg-amber-950/30',
          badge: 'bg-amber-900/80 text-amber-200 border-amber-600/80',
          icon: <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
          accentText: 'text-amber-300',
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
          border: 'border-command-border hover:border-gray-500 bg-command-surfaceLight',
          badge: 'bg-command-surfaceLight text-gray-300 border-command-border',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-gray-400 shrink-0" />,
          accentText: 'text-gray-300',
        };
    }
  };

  return (
    <div className="ops-panel p-3 flex flex-col h-full min-h-[220px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-1.5 mb-2">
        <div className="flex items-center space-x-2">
          <BellRing className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Alerts [{alerts.length}]
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1 font-mono text-[11px]">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'ALL'
                ? 'bg-orange-700 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            ALL ({alerts.length})
          </button>
          <button
            onClick={() => setFilter('CANDIDATES')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'CANDIDATES'
                ? 'bg-amber-900/80 text-amber-200 font-bold border border-amber-700'
                : 'text-gray-400 hover:text-amber-300'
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
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-4">
            <span className="text-sm">
              {filter !== 'ALL'
                ? 'No alerts in this category.'
                : state === 'IDLE'
                  ? 'No alerts yet — the mission has not started.'
                  : state === 'PAUSED'
                    ? 'No alerts yet — mission paused.'
                    : state === 'COMPLETE'
                      ? 'Mission complete — no alerts were raised.'
                      : 'No alerts yet — the rover is searching.'}
            </span>
            <span className="text-[12px] text-gray-300 mt-0.5">
              Survivor candidates, unresolved anomalies and high hazards appear here.
            </span>
          </div>
        ) : (
          filteredAlerts.map(alert => {
            const style = getAlertStyle(alert.type);
            return (
              <div
                key={alert.id}
                onClick={() => onSelectZone && onSelectZone(alert.zoneId)}
                className={`triage-tag flex flex-col p-1.5 border transition cursor-pointer ${style.border}`}
                title={`Click to inspect Zone ${alert.zoneId}`}
              >
                {/* Alert Title Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    {style.icon}
                    <span className="px-1.5 py-0.5 rounded font-bold text-[11px] bg-orange-950 text-orange-300 border border-orange-800 shrink-0">
                      {alert.zoneId}
                    </span>
                    <span className={`font-semibold text-[11px] ${style.accentText}`}>
                      {alert.title}
                    </span>
                  </div>

                  {/* Status / Probability Badge */}
                  <div className="flex items-center space-x-1 shrink-0 ml-1">
                    {alert.finalProbability !== undefined && (
                      <span className="px-1 py-0.5 rounded font-bold text-[11px] bg-command-surfaceLight text-orange-300 border border-command-border">
                        {alert.finalProbability}% PROB
                      </span>
                    )}
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-bold border uppercase tracking-wider ${style.badge}`}
                    >
                      {alert.status}
                    </span>
                  </div>
                </div>

                {/* Subtitle / Details */}
                {alert.detail && (
                  <p className="text-[11px] text-gray-400 mt-1  pl-5">
                    {alert.detail}
                  </p>
                )}

                {/* Meta footer */}
                <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1 pl-5">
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
                    <Clock className="w-2.5 h-2.5 text-gray-400" />
                    <span>{alert.timestamp} (T+{alert.relativeSeconds}s)</span>
                    <ChevronRight className="w-3 h-3 text-gray-400" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Mandatory Regulatory & Proof-of-concept Disclaimer */}
      <div className="border-t border-command-border pt-1 mt-1 flex items-center justify-between text-[11px] text-gray-400 font-mono">
        <span className="text-amber-500/80 font-medium">
          Simulated proof-of-concept — not real survivor confirmation.
        </span>
        <span className="text-gray-400 shrink-0 ml-1">
          {filteredAlerts.length} / {alerts.length} SHOWN
        </span>
      </div>
    </div>
  );
};
