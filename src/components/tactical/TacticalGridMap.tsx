// Sector map for RES-Q ROVER — rescue cartography on map-paper.
// Earthquake: cracked streets, building footprints, rubble fields.
// Flood: water-depth bands, currents, submerged rooftops, shallow ford.
// Cells are real buttons (keyboard-focusable); route, trail, beacons and
// the rover are SVG/HTML overlays so text never truncates or overlaps.

import React, { useState } from 'react';
import { DisasterMode, Zone, RoverKinematics, RoverState } from '../../types/simulation';
import { COL_LETTERS } from '../../simulation/disasterEnvironment';
import { ZoomIn, ZoomOut, MapPin } from 'lucide-react';

interface TacticalGridMapProps {
  grid: Zone[][];
  mode: DisasterMode;
  roverKinematics: RoverKinematics;
  roverState: RoverState;
  targetZone?: Zone | null;
  route?: Array<{ row: number; col: number }>;
  onSelectZone: (zone: Zone) => void;
  selectedZoneId?: string;
}

type CellKind =
  | 'BLOCKED'
  | 'CANDIDATE'
  | 'UNRESOLVED'
  | 'HIGH_PROB'
  | 'MOD_EVIDENCE'
  | 'CLEAR'
  | 'TARGET'
  | 'UNSEARCHED';

function cellKind(zone: Zone, isTarget: boolean): CellKind {
  if (!zone.isAccessible) return 'BLOCKED';
  if (zone.searchStatus === 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE') return 'CANDIDATE';
  if (zone.searchStatus === 'UNRESOLVED') return 'UNRESOLVED';
  const prob =
    zone.finalProbability ??
    zone.deepScanResult?.deepScanProbability ??
    zone.survivorAssessment?.survivorProbability ??
    null;
  if (zone.searchStatus !== 'UNSEARCHED' && prob !== null) {
    if (prob >= 70) return 'HIGH_PROB';
    if (prob >= 40) return 'MOD_EVIDENCE';
    return 'CLEAR';
  }
  if (isTarget) return 'TARGET';
  return 'UNSEARCHED';
}

const STAMP: Record<CellKind, { text: string; className: string }> = {
  BLOCKED: { text: 'BLOCKED', className: 'bg-rescue-red text-white' },
  CANDIDATE: { text: '✦ CANDIDATE', className: 'bg-rescue-orange text-black' },
  UNRESOLVED: { text: '? UNRESOLVED', className: 'bg-rescue-yellow text-black' },
  HIGH_PROB: { text: '★ HIGH PROB', className: 'bg-rescue-red text-white' },
  MOD_EVIDENCE: { text: '◈ MOD EVIDENCE', className: 'bg-rescue-yellow/80 text-black' },
  CLEAR: { text: '✓ CLEAR', className: 'bg-emerald-800/85 text-white' },
  TARGET: { text: '◎ TARGET', className: 'bg-black text-rescue-yellow' },
  UNSEARCHED: { text: 'UNSEARCHED', className: 'bg-black/45 text-paper' },
};

function terrainStyle(zone: Zone, mode: DisasterMode): React.CSSProperties {
  const seedX = (zone.row * 37 + zone.col * 17) % 60;
  const seedY = (zone.row * 23 + zone.col * 41) % 60;
  if (mode === 'EARTHQUAKE') {
    switch (zone.terrainType) {
      case 'COLLAPSED_SLAB':
        return {
          backgroundColor: '#7d6c55',
          backgroundImage:
            'repeating-linear-gradient(-45deg, rgba(217,45,32,0.35) 0 8px, rgba(23,19,16,0.35) 8px 16px)',
        };
      case 'RUBBLE':
        return {
          backgroundColor: '#c4ae87',
          backgroundImage: `radial-gradient(rgba(70,56,38,0.55) 2px, transparent 2.5px), radial-gradient(rgba(240,234,216,0.5) 1.5px, transparent 2px)`,
          backgroundSize: '17px 15px, 23px 19px',
          backgroundPosition: `${seedX}px ${seedY}px, ${seedY}px ${seedX}px`,
        };
      case 'CAVITY_VOID':
        return {
          backgroundColor: '#b3a07c',
          backgroundImage:
            'repeating-radial-gradient(circle at 50% 55%, transparent 0 9px, rgba(70,56,38,0.35) 9px 10px)',
        };
      default:
        return {
          backgroundColor: '#ded2b4',
          backgroundImage:
            'linear-gradient(rgba(70,56,38,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(70,56,38,0.14) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          backgroundPosition: `${seedX}px ${seedY}px`,
        };
    }
  }
  switch (zone.terrainType) {
    case 'WATER_DEEP':
      return {
        backgroundColor: '#12536b',
        backgroundImage:
          'repeating-linear-gradient(115deg, rgba(240,234,216,0.20) 0 2px, transparent 2px 14px), repeating-linear-gradient(25deg, rgba(0,0,0,0.18) 0 3px, transparent 3px 18px)',
        backgroundPosition: `${seedX}px ${seedY}px`,
      };
    case 'SUBMERGED_STRUCTURE':
      return {
        backgroundColor: '#9dbfb4',
        backgroundImage:
          'repeating-linear-gradient(100deg, rgba(18,83,107,0.22) 0 2px, transparent 2px 16px)',
      };
    case 'WATER_SHALLOW':
      // The C4 ford gets a paler, calmer wading tone.
      return {
        backgroundColor: zone.hazardScore >= 40 ? '#a8c8bd' : '#bfd8cf',
        backgroundImage:
          'repeating-linear-gradient(100deg, rgba(18,83,107,0.16) 0 2px, transparent 2px 18px)',
        backgroundPosition: `${seedX}px ${seedY}px`,
      };
    default:
      return { backgroundColor: '#e0d7ba' };
  }
}

function cellAriaLabel(zone: Zone, kind: CellKind): string {
  const prob =
    zone.finalProbability ??
    zone.deepScanResult?.deepScanProbability ??
    zone.survivorAssessment?.survivorProbability;
  const parts = [`Sector ${zone.id}`];
  if (kind === 'BLOCKED') parts.push('blocked, impassable');
  else if (zone.searchStatus === 'UNSEARCHED') parts.push('not yet searched');
  else parts.push(`searched, survivor probability ${prob ?? 0}%`);
  if (kind === 'CANDIDATE') parts.push('high-confidence survivor candidate');
  if (kind === 'UNRESOLVED') parts.push('unresolved zone');
  if (kind === 'TARGET') parts.push('current rover target');
  parts.push(`hazard score ${zone.hazardScore} of 100`);
  return parts.join(', ');
}

export const TacticalGridMap: React.FC<TacticalGridMapProps> = ({
  grid,
  mode,
  roverKinematics,
  roverState,
  targetZone,
  route = [],
  onSelectZone,
  selectedZoneId,
}) => {
  const [showSweep, setShowSweep] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);

  const roverCellRow = Math.round(roverKinematics.y);
  const roverCellCol = Math.round(roverKinematics.x);
  const roverLeft = ((roverKinematics.x + 0.5) / 6) * 100;
  const roverTop = ((roverKinematics.y + 0.5) / 6) * 100;
  const headingDeg = (roverKinematics.headingRad * 180) / Math.PI;

  const toSvg = (x: number, y: number) => `${(x + 0.5) * 100},${(y + 0.5) * 100}`;
  const trailPoints = roverKinematics.pathTrail.map(pt => toSvg(pt.x, pt.y)).join(' ');
  const routePoints = [
    toSvg(roverKinematics.x, roverKinematics.y),
    ...route.map(cell => toSvg(cell.col, cell.row)),
  ].join(' ');

  const candidates = grid.flat().filter(z => cellKind(z, false) === 'CANDIDATE');

  return (
    <section aria-label="Sector map" className="ops-panel flex h-full flex-col">
      {/* Map header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-command-border px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-rescue-orange" aria-hidden="true" />
          <h2 className="text-xl font-bold uppercase leading-none text-paper">
            Sector map
            <span className="ml-2 text-base font-semibold text-gray-300">
              {mode === 'EARTHQUAKE' ? 'Earthquake rubble field' : 'Flood waterline'}
            </span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSweep(v => !v)}
            aria-pressed={showSweep}
            className={`border px-2.5 py-1 font-display text-base font-semibold uppercase tracking-wider transition-colors ${
              showSweep
                ? 'border-rescue-orange bg-rescue-orange text-black'
                : 'border-command-border bg-command-surfaceLight text-gray-300 hover:text-paper'
            }`}
          >
            Sensor sweep {showSweep ? 'on' : 'off'}
          </button>
          <div className="flex items-center gap-1 border border-command-border bg-command-bg p-0.5">
            <button
              onClick={() => setZoomLevel(z => Math.max(1, Math.round((z - 0.1) * 10) / 10))}
              aria-label="Zoom map out"
              className="p-1 text-gray-300 transition-colors hover:text-paper"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="px-1 font-mono text-[13px] text-gray-300">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(z => Math.min(1.4, Math.round((z + 0.1) * 10) / 10))}
              aria-label="Zoom map in"
              className="p-1 text-gray-300 transition-colors hover:text-paper"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Map-paper sheet with coordinate rulers */}
      <div className="map-paper flex flex-1 items-center px-3 pb-2 pt-2 text-[#241d13]">
        <div className="mx-auto w-[min(100%,80vh)]">
          {/* Column ruler */}
          <div className="grid" style={{ gridTemplateColumns: '26px repeat(6, 1fr)' }} aria-hidden="true">
            <span />
            {COL_LETTERS.map(letter => (
              <span
                key={letter}
                className="pb-1 text-center font-display text-lg font-bold leading-none"
              >
                {letter}
              </span>
            ))}
          </div>

          <div className="grid" style={{ gridTemplateColumns: '26px 1fr' }}>
            {/* Row ruler */}
            <div className="grid grid-rows-6" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <span
                  key={n}
                  className="flex items-center justify-center font-display text-lg font-bold leading-none"
                >
                  {n}
                </span>
              ))}
            </div>

            {/* The 6x6 sector sheet */}
            <div className="relative aspect-square overflow-hidden border-2 border-[#241d13]">
              <div
                className="absolute inset-0 transition-transform duration-300"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <div className="grid h-full grid-cols-6 grid-rows-6">
                  {grid.flat().map(zone => {
                    const isTarget = Boolean(targetZone && targetZone.id === zone.id);
                    const kind = cellKind(zone, isTarget);
                    const isSelected = selectedZoneId === zone.id;
                    const isRoverCell = zone.row === roverCellRow && zone.col === roverCellCol;
                    const prob =
                      zone.searchStatus !== 'UNSEARCHED'
                        ? (zone.finalProbability ??
                          zone.deepScanResult?.deepScanProbability ??
                          zone.survivorAssessment?.survivorProbability ??
                          null)
                        : null;
                    const stamp = STAMP[kind];
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => onSelectZone(zone)}
                        aria-label={cellAriaLabel(zone, kind)}
                        aria-pressed={isSelected}
                        className="group relative flex flex-col items-center justify-between overflow-hidden border border-[#241d13]/55 p-1 text-left focus-visible:z-30"
                        style={{
                          ...terrainStyle(zone, mode),
                          boxShadow: isSelected
                            ? 'inset 0 0 0 3px #171310, inset 0 0 0 5px #f5b921'
                            : isTarget
                              ? 'inset 0 0 0 3px #f06414'
                              : kind === 'CANDIDATE'
                                ? 'inset 0 0 0 3px #f06414'
                                : undefined,
                        }}
                      >
                        {/* Building footprint / rooftop outline */}
                        {((mode === 'EARTHQUAKE' && zone.terrainType !== 'COLLAPSED_SLAB') ||
                          (mode === 'FLOOD' && zone.terrainType === 'SUBMERGED_STRUCTURE')) && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute border-2 border-[#241d13]/35"
                            style={{
                              left: `${18 + ((zone.row * 13 + zone.col * 7) % 22)}%`,
                              top: `${22 + ((zone.row * 7 + zone.col * 11) % 20)}%`,
                              width: '42%',
                              height: '34%',
                              transform: `rotate(${((zone.row + zone.col) % 3) * 4 - 4}deg)`,
                            }}
                          />
                        )}

                        <span className="relative z-10 flex w-full items-start justify-between leading-none">
                          <span className="bg-[#f0ead8]/85 px-1 font-mono text-[12px] font-semibold text-[#241d13]">
                            {zone.id}
                          </span>
                          {prob !== null && kind !== 'BLOCKED' && (
                            <span
                              className={`px-1 font-mono text-[12px] font-bold ${
                                prob >= 70
                                  ? 'bg-rescue-red text-white'
                                  : prob >= 40
                                    ? 'bg-rescue-yellow text-black'
                                    : 'bg-[#241d13]/75 text-paper'
                              }`}
                            >
                              {prob}%
                            </span>
                          )}
                        </span>

                        <span
                          aria-hidden="true"
                          className={`relative z-10 px-1 py-0.5 text-center font-display text-[13px] font-bold uppercase leading-none tracking-wide sm:text-[15px] ${stamp.className} ${
                            isRoverCell ? 'opacity-0' : ''
                          }`}
                        >
                          {stamp.text}
                        </span>

                        <span className="relative z-10 flex h-4 items-end leading-none">
                          {zone.isAccessible && zone.hazardScore >= 70 && (
                            <span className="bg-rescue-red px-1 font-display text-[12px] font-bold uppercase text-white">
                              ⚠ Hazard
                            </span>
                          )}
                          {zone.isAccessible && zone.hazardScore >= 40 && zone.hazardScore < 70 && (
                            <span className="bg-rescue-yellow px-1 font-display text-[12px] font-bold uppercase text-black">
                              ⚠ Caution
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Cartography + route overlay */}
                <svg
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                  viewBox="0 0 600 600"
                  aria-hidden="true"
                >
                  {mode === 'EARTHQUAKE' ? (
                    <g stroke="rgba(36,29,19,0.4)" strokeWidth="2" fill="none">
                      <polyline points="0,150 120,185 210,160 330,230 470,210 600,260" />
                      <polyline points="90,600 150,470 130,350 220,250" />
                      <polyline points="600,90 480,140 430,90 340,130" />
                    </g>
                  ) : (
                    <g stroke="rgba(18,83,107,0.45)" strokeWidth="2" fill="none">
                      <path d="M0,120 C150,80 260,170 420,130 S560,90 600,120" />
                      <path d="M0,330 C140,290 300,380 450,330 S570,300 600,330" />
                      <path d="M0,520 C160,480 320,560 480,515 S570,495 600,520" />
                    </g>
                  )}

                  {/* Track trail */}
                  {roverKinematics.pathTrail.length > 1 && (
                    <polyline
                      points={trailPoints}
                      fill="none"
                      stroke="rgba(23,19,16,0.65)"
                      strokeWidth="7"
                      strokeDasharray="3 9"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Planned route to target */}
                  {route.length > 0 && (
                    <polyline
                      points={routePoints}
                      fill="none"
                      stroke="#f06414"
                      strokeWidth="4"
                      strokeDasharray="12 9"
                      strokeLinecap="round"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="42"
                        to="0"
                        dur="1.2s"
                        repeatCount="indefinite"
                      />
                    </polyline>
                  )}

                  {/* Survivor candidate beacons */}
                  {candidates.map(zone => (
                    <g key={zone.id}>
                      <circle
                        cx={(zone.col + 0.5) * 100}
                        cy={(zone.row + 0.5) * 100}
                        r="16"
                        fill="none"
                        stroke="#f06414"
                        strokeWidth="4"
                      >
                        <animate attributeName="r" values="12;30" dur="1.6s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.95;0" dur="1.6s" repeatCount="indefinite" />
                      </circle>
                      <path
                        d={`M ${(zone.col + 0.5) * 100 - 11} ${(zone.row + 0.5) * 100} h22 M ${(zone.col + 0.5) * 100} ${(zone.row + 0.5) * 100 - 11} v22`}
                        stroke="#d92d20"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </g>
                  ))}

                  {/* Deep Scan dwell rings */}
                  {roverState === 'DEEP_SCAN' &&
                    [0, 1, 2].map(i => (
                      <circle
                        key={i}
                        cx={(roverKinematics.x + 0.5) * 100}
                        cy={(roverKinematics.y + 0.5) * 100}
                        r="14"
                        fill="none"
                        stroke="#f06414"
                        strokeWidth="4"
                      >
                        <animate
                          attributeName="r"
                          values="12;58"
                          dur="1.8s"
                          begin={`${i * 0.6}s`}
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="0.9;0"
                          dur="1.8s"
                          begin={`${i * 0.6}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}
                </svg>

                {/* Sensor sweep cone */}
                {showSweep && (roverState === 'SEARCHING' || roverState === 'DEEP_SCAN') && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-10 aspect-square w-[30%] -translate-x-1/2 -translate-y-1/2 animate-[spin_3.2s_linear_infinite] rounded-full"
                    style={{
                      left: `${roverLeft}%`,
                      top: `${roverTop}%`,
                      background:
                        'conic-gradient(from 0deg, rgba(240,100,20,0.42), rgba(240,100,20,0.08) 55deg, transparent 80deg)',
                    }}
                  />
                )}

                {/* Rover marker */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20 w-[11%] min-w-[36px] -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${roverLeft}%`, top: `${roverTop}%` }}
                >
                  <svg
                    viewBox="0 0 48 40"
                    className="w-full drop-shadow-[0_2px_2px_rgba(23,19,16,0.55)]"
                    style={{ transform: `rotate(${headingDeg}deg)` }}
                  >
                    <rect x="4" y="3" width="40" height="8" fill="#241d13" />
                    <rect x="4" y="29" width="40" height="8" fill="#241d13" />
                    {[9, 17, 25, 33].map(x => (
                      <g key={x} fill="#f0ead8">
                        <rect x={x} y="4.5" width="3" height="5" />
                        <rect x={x} y="30.5" width="3" height="5" />
                      </g>
                    ))}
                    <rect x="10" y="11" width="28" height="18" fill="#f06414" stroke="#241d13" strokeWidth="2" />
                    <circle cx="24" cy="20" r="6" fill="#241d13" />
                    <circle cx="24" cy="20" r="2.6" fill="#f0ead8" />
                    <rect x="38" y="17.5" width="7" height="5" fill="#241d13" />
                    <circle cx="43" cy="20" r="1.8" fill="#f5b921" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Scale bar + north + ford note */}
          <div className="flex items-center justify-between pt-1.5 font-mono text-[12px] font-medium">
            <span aria-hidden="true" className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-10 border border-[#241d13] bg-[#241d13]" />
              <span className="inline-block h-2 w-10 border border-[#241d13]" />
              10 m
            </span>
            <span>
              {mode === 'FLOOD'
                ? 'Deep water impassable · C4 = shallow ford'
                : 'Collapsed slabs impassable · rubble passable'}
            </span>
            <span aria-hidden="true" className="font-display text-base font-bold">
              N ↑
            </span>
          </div>
        </div>
      </div>

      {/* Legend — text + pattern, never colour alone */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-command-border px-3.5 py-2 text-[13px] text-gray-200">
        <span><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 bg-emerald-800 align-[-2px]" />✓ Searched clear</span>
        <span><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 bg-black/50 align-[-2px]" />Unsearched</span>
        <span><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 border-2 border-rescue-orange align-[-2px]" />◎ Target / route</span>
        <span><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 bg-rescue-orange align-[-2px]" />✦ Survivor candidate</span>
        <span><span aria-hidden="true" className="mr-1 inline-block h-3 w-3 bg-rescue-yellow align-[-2px]" />? Unresolved</span>
        <span>
          <span aria-hidden="true" className="hazard-stripes mr-1 inline-block h-3 w-3 align-[-2px]" />
          Blocked / hazard
        </span>
        <span className="text-gray-300">Click or tab to a sector to inspect it.</span>
      </div>
    </section>
  );
};
