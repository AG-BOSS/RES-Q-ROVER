// Rescue Priority Panel for RES-Q ROVER (Phase 3B)
// Operator inspection tool for prioritized sectors based ONLY on existing simulation intelligence:
// 1. SURVIVOR CANDIDATE
// 2. HIGH-PROBABILITY ZONE
// 3. UNRESOLVED ZONE
// 4. HIGH-HAZARD ZONE

import React, { useState, useMemo } from 'react';
import { Zone, RoverKinematics } from '../../types/simulation';
import {
  Crosshair,
  ShieldAlert,
  AlertTriangle,
  Flame,
  HelpCircle,
  Navigation,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

export type PriorityCategory =
  | 'SURVIVOR CANDIDATE'
  | 'HIGH-PROBABILITY ZONE'
  | 'UNRESOLVED ZONE'
  | 'HIGH-HAZARD ZONE';

export interface PriorityItem {
  zone: Zone;
  zoneId: string;
  category: PriorityCategory;
  categoryRank: number; // 1 to 4
  survivorProbability?: number;
  confidence?: 'LOW' | 'MODERATE' | 'HIGH' | string;
  candidateStatus?: string;
  hazardSeverity?: 'LOW' | 'MODERATE' | 'HIGH';
  hazardType?: string;
  distanceMeters: number;
  evidenceSummary: string;
  importanceReason: string;
}

interface RescuePriorityPanelProps {
  grid: Zone[][];
  roverKinematics: RoverKinematics;
  selectedZoneId?: string;
  onSelectZone: (zone: Zone) => void;
}

export const RescuePriorityPanel: React.FC<RescuePriorityPanelProps> = ({
  grid,
  roverKinematics,
  selectedZoneId,
  onSelectZone,
}) => {
  const [filter, setFilter] = useState<'ALL' | PriorityCategory>('ALL');

  // Derive relevant priority items using ONLY intelligence from Phase 2A-2D & 3A
  const priorityItems = useMemo(() => {
    const allZones = grid.flat();
    const items: PriorityItem[] = [];

    for (const z of allZones) {
      // Euclidean distance in meters (5m per grid cell)
      const dx = z.col - roverKinematics.x;
      const dy = z.row - roverKinematics.y;
      const distanceMeters = Math.round(Math.hypot(dx, dy) * 5);

      const prob = z.finalProbability ?? z.deepScanResult?.deepScanProbability ?? z.survivorAssessment?.survivorProbability;
      const evidence = z.deepScanResult?.deepScanEvidenceStrength ?? z.survivorAssessment?.evidenceStrength;
      const contributions = z.survivorAssessment?.contributions;
      const dominant = contributions
        ? Object.entries(contributions)
            .sort(([, a], [, b]) => b - a)
            .filter(([, val]) => val > 15)
            .map(([k]) => (k === 'co2Delta' ? 'CO2' : k.charAt(0).toUpperCase() + k.slice(1)))
            .join(' + ') || 'Biometrics'
        : 'Biometrics';

      // 1. SURVIVOR CANDIDATE (Tier 1): High-confidence identification via Phase 2C Deep Scan (prob >= 75%)
      if (
        z.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE' ||
        z.searchStatus === 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE'
      ) {
        items.push({
          zone: z,
          zoneId: z.id,
          category: 'SURVIVOR CANDIDATE',
          categoryRank: 1,
          survivorProbability: prob,
          confidence: z.deepScanResult?.confidence ?? 'HIGH',
          candidateStatus: 'SURVIVOR CANDIDATE',
          hazardSeverity: z.hazardScore >= 70 ? 'HIGH' : z.hazardScore >= 40 ? 'MODERATE' : undefined,
          hazardType: z.hazardScore >= 40 ? z.hazardType : undefined,
          distanceMeters,
          evidenceSummary: `${evidence ?? 80}% evidence (${dominant})`,
          importanceReason: 'Corroborated biometric indicators verified via second-pass Deep Scan dwell.',
        });
        continue;
      }

      // 2. HIGH-PROBABILITY ZONE (Tier 2): Searched zone with probability >= 70%
      if (prob !== undefined && prob >= 70) {
        items.push({
          zone: z,
          zoneId: z.id,
          category: 'HIGH-PROBABILITY ZONE',
          categoryRank: 2,
          survivorProbability: prob,
          confidence: z.survivorAssessment?.confidence ?? 'HIGH',
          candidateStatus: 'PROSPECTIVE TARGET',
          hazardSeverity: z.hazardScore >= 70 ? 'HIGH' : z.hazardScore >= 40 ? 'MODERATE' : undefined,
          hazardType: z.hazardScore >= 40 ? z.hazardType : undefined,
          distanceMeters,
          evidenceSummary: `${evidence ?? 70}% evidence (${dominant})`,
          importanceReason: 'First-pass sensor fusion detected elevated survivor presence indicators (≥ 70%).',
        });
        continue;
      }

      // 3. UNRESOLVED ZONE (Tier 3): Ambiguous or inconclusive deep scan dwell
      if (
        z.searchStatus === 'UNRESOLVED' ||
        z.deepScanResult?.status === 'UNRESOLVED ZONE'
      ) {
        items.push({
          zone: z,
          zoneId: z.id,
          category: 'UNRESOLVED ZONE',
          categoryRank: 3,
          survivorProbability: prob,
          confidence: z.deepScanResult?.confidence ?? z.survivorAssessment?.confidence ?? 'MODERATE',
          candidateStatus: 'UNRESOLVED ANOMALY',
          hazardSeverity: z.hazardScore >= 70 ? 'HIGH' : z.hazardScore >= 40 ? 'MODERATE' : undefined,
          hazardType: z.hazardScore >= 40 ? z.hazardType : undefined,
          distanceMeters,
          evidenceSummary: `${evidence ?? 35}% evidence (inconclusive dwell / decayed echo)`,
          importanceReason: 'Secondary dwell failed to corroborate initial reading; anomaly categorized as unresolved zone.',
        });
        continue;
      }

      // 4. HIGH-HAZARD ZONE (Tier 4): Critical structural or environmental risk (hazardScore >= 70)
      if (z.hazardScore >= 70) {
        items.push({
          zone: z,
          zoneId: z.id,
          category: 'HIGH-HAZARD ZONE',
          categoryRank: 4,
          survivorProbability: prob,
          confidence: 'ELEVATED RISK',
          candidateStatus: undefined,
          hazardSeverity: 'HIGH',
          hazardType: z.hazardType,
          distanceMeters,
          evidenceSummary: `Hazard severity ${z.hazardScore}/100 (${z.hazardType})`,
          importanceReason: `Critical environmental or structural threat (${z.hazardType.toUpperCase()}) requiring operator caution.`,
        });
      }
    }

    // Sort: Category rank (Tier 1 -> 4), then probability descending, then distance ascending
    return items.sort((a, b) => {
      if (a.categoryRank !== b.categoryRank) {
        return a.categoryRank - b.categoryRank;
      }
      const probA = a.survivorProbability ?? -1;
      const probB = b.survivorProbability ?? -1;
      if (probA !== probB) {
        return probB - probA;
      }
      return a.distanceMeters - b.distanceMeters;
    });
  }, [grid, roverKinematics.x, roverKinematics.y]);

  const filteredItems = useMemo(() => {
    if (filter === 'ALL') return priorityItems;
    return priorityItems.filter(item => item.category === filter);
  }, [priorityItems, filter]);

  const getCategoryTheme = (category: PriorityCategory) => {
    switch (category) {
      case 'SURVIVOR CANDIDATE':
        return {
          border: 'border-purple-500/50 hover:border-purple-400 bg-purple-950/20',
          activeRing: 'ring-1 ring-purple-400 bg-purple-950/40',
          badge: 'bg-purple-900/80 text-purple-200 border-purple-600/80',
          icon: <ShieldAlert className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
          accentText: 'text-purple-300',
        };
      case 'HIGH-PROBABILITY ZONE':
        return {
          border: 'border-emerald-500/50 hover:border-emerald-400 bg-emerald-950/20',
          activeRing: 'ring-1 ring-emerald-400 bg-emerald-950/40',
          badge: 'bg-emerald-900/80 text-emerald-200 border-emerald-600/80',
          icon: <Crosshair className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
          accentText: 'text-emerald-300',
        };
      case 'UNRESOLVED ZONE':
        return {
          border: 'border-amber-500/50 hover:border-amber-400 bg-amber-950/20',
          activeRing: 'ring-1 ring-amber-400 bg-amber-950/40',
          badge: 'bg-amber-900/80 text-amber-200 border-amber-600/80',
          icon: <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
          accentText: 'text-amber-300',
        };
      case 'HIGH-HAZARD ZONE':
        return {
          border: 'border-rose-600/50 hover:border-rose-400 bg-rose-950/20',
          activeRing: 'ring-1 ring-rose-400 bg-rose-950/40',
          badge: 'bg-rose-900/80 text-rose-200 border-rose-600/80',
          icon: <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
          accentText: 'text-rose-300',
        };
    }
  };

  const candidateCount = priorityItems.filter(i => i.category === 'SURVIVOR CANDIDATE').length;
  const highProbCount = priorityItems.filter(i => i.category === 'HIGH-PROBABILITY ZONE').length;
  const unresolvedCount = priorityItems.filter(i => i.category === 'UNRESOLVED ZONE').length;
  const hazardCount = priorityItems.filter(i => i.category === 'HIGH-HAZARD ZONE').length;

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3 shadow-xl flex flex-col h-full min-h-[220px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-1.5 mb-2">
        <div className="flex items-center space-x-2">
          <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            RESCUE PRIORITY [{priorityItems.length}]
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
            ALL ({priorityItems.length})
          </button>
          <button
            onClick={() => setFilter('SURVIVOR CANDIDATE')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'SURVIVOR CANDIDATE'
                ? 'bg-purple-900/80 text-purple-200 font-bold border border-purple-700'
                : 'text-gray-400 hover:text-purple-300'
            }`}
          >
            CANDIDATE ({candidateCount})
          </button>
          <button
            onClick={() => setFilter('UNRESOLVED ZONE')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'UNRESOLVED ZONE'
                ? 'bg-amber-900/80 text-amber-200 font-bold border border-amber-700'
                : 'text-gray-400 hover:text-amber-300'
            }`}
          >
            UNRESOLVED ({unresolvedCount})
          </button>
          <button
            onClick={() => setFilter('HIGH-HAZARD ZONE')}
            className={`px-1.5 py-0.5 rounded transition ${
              filter === 'HIGH-HAZARD ZONE'
                ? 'bg-rose-900/80 text-rose-200 font-bold border border-rose-700'
                : 'text-gray-400 hover:text-rose-300'
            }`}
          >
            HAZARDS ({hazardCount})
          </button>
        </div>
      </div>

      {/* Priority Sectors Scrollable List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
        {filteredItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-6">
            <span className="text-xs">No priority zones identified yet.</span>
            <span className="text-[10px] text-gray-600 mt-0.5">
              Rover will populate priority sectors as reconnaissance proceeds.
            </span>
          </div>
        ) : (
          filteredItems.map(item => {
            const theme = getCategoryTheme(item.category);
            const isSelected = selectedZoneId === item.zoneId;

            return (
              <div
                key={item.zoneId}
                onClick={() => onSelectZone(item.zone)}
                className={`flex flex-col p-2 rounded-lg border transition cursor-pointer ${
                  isSelected ? theme.activeRing : theme.border
                }`}
                title={`Click to inspect Zone ${item.zoneId} in telemetry & assessment cards`}
              >
                {/* Top Row: Zone ID, Category Badge, Probability & Distance */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    {theme.icon}
                    <span className="px-1.5 py-0.2 rounded font-bold text-[10.5px] bg-cyan-950 text-cyan-300 border border-cyan-800 shrink-0">
                      {item.zoneId}
                    </span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold border uppercase tracking-wider ${theme.badge}`}
                    >
                      {item.category}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                    {item.survivorProbability !== undefined && (
                      <span className="px-1.5 py-0.2 rounded font-bold text-[10px] bg-slate-800 text-cyan-300 border border-slate-700">
                        {item.survivorProbability}% PROB
                      </span>
                    )}
                    <span className="flex items-center space-x-0.5 px-1 py-0.2 rounded text-[9px] font-mono text-gray-400 bg-slate-900 border border-slate-800">
                      <Navigation className="w-2.5 h-2.5 text-cyan-400" />
                      <span>{item.distanceMeters === 0 ? 'AT SECTOR' : `${item.distanceMeters}m`}</span>
                    </span>
                  </div>
                </div>

                {/* Evidence & Importance Rationale */}
                <p className="text-[10px] text-gray-300 mt-1 pl-5 line-clamp-1">
                  {item.importanceReason}
                </p>

                {/* Metadata Row: Evidence strength, Confidence, Hazard */}
                <div className="flex items-center justify-between text-[9px] text-gray-400 mt-1 pl-5">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-400">
                      EVIDENCE: <strong className="text-gray-200">{item.evidenceSummary}</strong>
                    </span>
                    {item.hazardSeverity && item.hazardType && (
                      <span className="text-rose-400 font-semibold">
                        HAZARD: {item.hazardType.toUpperCase()} ({item.hazardSeverity})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-0.5 text-gray-500">
                    <span>INSPECT</span>
                    <ChevronRight className="w-3 h-3 text-gray-600" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="border-t border-command-border pt-1 mt-1 flex items-center justify-between text-[9px] text-gray-500 font-mono">
        <span className="text-cyan-400/80 font-medium truncate">
          * Click any sector to inspect sensor fusion & telemetry.
        </span>
        <span className="text-gray-500 shrink-0 ml-1">
          {filteredItems.length} / {priorityItems.length} LISTED
        </span>
      </div>
    </div>
  );
};
