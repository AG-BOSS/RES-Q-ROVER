// Sensor instruments for RES-Q ROVER. Each channel is drawn like what it
// measures — heat strip, waveform, gauge, camera frame, depth column —
// instead of eight identical progress bars.

import React from 'react';
import { SensorTelemetry, DisasterMode } from '../../types/simulation';
import {
  Camera,
  Flame,
  Wind,
  Mic,
  Activity,
  Radar,
  Waves,
  ShieldAlert,
  Radio,
  EyeOff,
} from 'lucide-react';

interface SensorTelemetryPanelProps {
  sensors: SensorTelemetry | null;
  mode: DisasterMode;
  zoneId: string;
  /** True when showing a sector the rover has not searched yet. */
  notSearched?: boolean;
}

const clampPct = (v: number) => Math.max(0, Math.min(100, v));

const Instrument: React.FC<{
  icon: React.ReactNode;
  title: string;
  status: string;
  statusClass: string;
  children: React.ReactNode;
}> = ({ icon, title, status, statusClass, children }) => (
  <div className="border border-command-border bg-command-surfaceLight/70 p-2.5">
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <span className="flex items-center gap-1.5 font-display text-[17px] font-semibold uppercase tracking-wide text-paper">
        {icon}
        {title}
      </span>
      <span className={`px-1.5 py-0.5 font-mono text-[11px] font-bold ${statusClass}`}>{status}</span>
    </div>
    {children}
  </div>
);

const Row: React.FC<{ label: string; value: string; valueClass?: string }> = ({
  label,
  value,
  valueClass = 'text-paper',
}) => (
  <div className="flex items-baseline justify-between gap-2 text-[13px]">
    <span className="text-gray-300">{label}</span>
    <span className={`font-mono font-semibold ${valueClass}`}>{value}</span>
  </div>
);

export const SensorTelemetryPanel: React.FC<SensorTelemetryPanelProps> = ({
  sensors,
  mode,
  zoneId,
  notSearched = false,
}) => {
  return (
    <section aria-label="Sensor instruments" className="ops-panel p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-command-border pb-2">
        <h3 className="flex items-center gap-2 text-xl font-bold uppercase leading-none text-paper">
          <Radio className="h-5 w-5 text-rescue-orange" aria-hidden="true" />
          Sensors — sector {zoneId}
        </h3>
        <span className="border border-command-border bg-command-bg px-2 py-0.5 font-mono text-[11px] font-bold text-gray-200">
          8 CHANNELS · SIMULATED
        </span>
      </div>

      {notSearched || !sensors ? (
        <div className="flex flex-col items-center gap-1.5 border border-dashed border-command-borderHighlight bg-command-bg/70 px-4 py-6 text-center">
          <EyeOff className="h-6 w-6 text-rescue-yellow" aria-hidden="true" />
          <p className="font-display text-lg font-semibold uppercase tracking-wide text-paper">
            Sector {zoneId} not yet searched
          </p>
          <p className="max-w-sm text-[13px] text-gray-300">
            No sensor data exists for this sector until the rover physically enters it. Select a
            searched sector, or start the mission and watch the readings arrive.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {/* Optical camera — framed feed */}
          <Instrument
            icon={<Camera className="h-4 w-4 text-teal-300" aria-hidden="true" />}
            title="Camera"
            status={sensors.optical.visualStatus.replace('_', ' ')}
            statusClass={
              sensors.optical.visualStatus === 'CLEAR'
                ? 'bg-emerald-800 text-white'
                : sensors.optical.visualStatus === 'OBSTRUCTED'
                  ? 'bg-rescue-red text-white'
                  : 'bg-command-bg text-gray-200'
            }
          >
            <div
              aria-hidden="true"
              className="relative mb-1.5 flex h-12 items-center justify-center overflow-hidden bg-[#100d0a]"
            >
              <span className="absolute left-1 top-1 h-3 w-3 border-l-2 border-t-2 border-paper/80" />
              <span className="absolute right-1 top-1 h-3 w-3 border-r-2 border-t-2 border-paper/80" />
              <span className="absolute bottom-1 left-1 h-3 w-3 border-b-2 border-l-2 border-paper/80" />
              <span className="absolute bottom-1 right-1 h-3 w-3 border-b-2 border-r-2 border-paper/80" />
              {sensors.optical.humanVisible ? (
                <span className="font-display text-base font-bold uppercase tracking-widest text-rescue-yellow">
                  ◉ Figure in frame
                </span>
              ) : (
                <span className="font-mono text-[12px] text-gray-300">
                  {sensors.optical.visualStatus === 'OBSTRUCTED'
                    ? '▓▓ view blocked ▓▓'
                    : 'no figure confirmed'}
                </span>
              )}
              <span
                className="absolute inset-y-0 right-0 bg-black/70"
                style={{ width: `${clampPct(sensors.optical.obstructionFactor * 100)}%` }}
              />
            </div>
            <Row label="Clarity / confidence" value={`${sensors.optical.confidence}%`} />
            <Row
              label="Obstruction"
              value={`${Math.round(sensors.optical.obstructionFactor * 100)}%`}
              valueClass={sensors.optical.obstructionFactor > 0.5 ? 'text-red-300' : 'text-emerald-300'}
            />
          </Instrument>

          {/* Thermal — heat strip with temperature marker */}
          <Instrument
            icon={<Flame className="h-4 w-4 text-rescue-orange" aria-hidden="true" />}
            title="Thermal"
            status={`${sensors.thermal.status} SIGNATURE`}
            statusClass={
              sensors.thermal.status === 'STRONG'
                ? 'bg-rescue-red text-white'
                : sensors.thermal.status === 'WEAK'
                  ? 'bg-rescue-yellow text-black'
                  : 'bg-command-bg text-gray-200'
            }
          >
            <div aria-hidden="true" className="relative mb-1 mt-2">
              <div
                className="h-4 w-full"
                style={{
                  background:
                    'linear-gradient(90deg, #14586b 0%, #2a9d8f 30%, #f5b921 55%, #f06414 78%, #d92d20 100%)',
                }}
              />
              <span
                className="absolute -top-1.5 h-7 w-[3px] bg-paper shadow-[0_0_0_1px_#171310]"
                style={{
                  left: `${clampPct(((sensors.thermal.temperatureC - 10) / 35) * 100)}%`,
                }}
              />
            </div>
            <div aria-hidden="true" className="mb-1 flex justify-between font-mono text-[11px] text-gray-300">
              <span>10°C</span>
              <span>ambient {sensors.thermal.ambientTempC}°C</span>
              <span>45°C</span>
            </div>
            <Row
              label="Surface temperature"
              value={`${sensors.thermal.temperatureC.toFixed(1)}°C`}
              valueClass={sensors.thermal.anomalyScore > 60 ? 'text-rescue-orange' : 'text-paper'}
            />
            <Row label="Heat anomaly" value={`${sensors.thermal.anomalyScore}%`} />
          </Instrument>

          {/* CO2 — dial gauge */}
          <Instrument
            icon={<Wind className="h-4 w-4 text-emerald-300" aria-hidden="true" />}
            title="CO₂ gas"
            status={sensors.co2.elevated ? 'ELEVATED' : 'BASELINE'}
            statusClass={
              sensors.co2.elevated ? 'bg-rescue-yellow text-black' : 'bg-emerald-800 text-white'
            }
          >
            <div className="flex items-end gap-3">
              <svg viewBox="0 0 100 58" className="w-24 shrink-0" aria-hidden="true">
                <path d="M8 52 A44 44 0 0 1 92 52" fill="none" stroke="#3d3428" strokeWidth="9" />
                <path
                  d="M8 52 A44 44 0 0 1 92 52"
                  fill="none"
                  stroke={sensors.co2.elevated ? '#f5b921' : '#4c956c'}
                  strokeWidth="9"
                  strokeDasharray={`${clampPct(((sensors.co2.currentPpm - 400) / 500) * 100) * 1.38} 200`}
                />
                <text x="50" y="46" textAnchor="middle" fill="#f0ead8" fontSize="15" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  {sensors.co2.currentPpm}
                </text>
                <text x="50" y="57" textAnchor="middle" fill="#c9c2b4" fontSize="8.5">
                  ppm
                </text>
              </svg>
              <div className="min-w-0 flex-1">
                <Row label="Baseline" value={`${sensors.co2.baselinePpm} ppm`} />
                <Row
                  label="Delta"
                  value={`+${sensors.co2.deltaPpm} ppm`}
                  valueClass={sensors.co2.deltaPpm > 100 ? 'text-rescue-yellow' : 'text-emerald-300'}
                />
              </div>
            </div>
            <p className="mt-1 text-[12px] leading-tight text-gray-300">
              Supporting evidence only — CO₂ alone never confirms a survivor.
            </p>
          </Instrument>

          {/* Acoustic — waveform */}
          <Instrument
            icon={<Mic className="h-4 w-4 text-rescue-yellow" aria-hidden="true" />}
            title="Acoustic"
            status={sensors.audio.soundType.replace(/_/g, ' ')}
            statusClass="bg-command-bg text-rescue-yellow"
          >
            <div aria-hidden="true" className="mb-1.5 flex h-12 items-center gap-[3px] bg-[#100d0a] px-2">
              {Array.from({ length: 26 }, (_, i) => {
                const wave =
                  Math.abs(Math.sin(i * 1.7 + sensors.audio.frequencyHz / 90)) *
                  (0.25 + sensors.audio.anomalyScore / 100);
                return (
                  <span
                    key={i}
                    className={sensors.audio.anomalyScore > 50 ? 'bg-rescue-yellow' : 'bg-gray-400'}
                    style={{ width: 3, height: `${Math.max(8, wave * 100)}%` }}
                  />
                );
              })}
            </div>
            <Row label="Sound anomaly" value={`${sensors.audio.anomalyScore}%`} />
            <Row
              label="Frequency · level"
              value={`${sensors.audio.frequencyHz} Hz · ${sensors.audio.decibels} dB`}
            />
          </Instrument>

          {/* LiDAR — depth bars */}
          <Instrument
            icon={<Radar className="h-4 w-4 text-teal-300" aria-hidden="true" />}
            title="LiDAR"
            status={sensors.spatialLidar.microMotionDetected ? 'MICRO-MOTION' : 'STATIC'}
            statusClass={
              sensors.spatialLidar.microMotionDetected
                ? 'bg-rescue-red text-white'
                : 'bg-command-bg text-gray-200'
            }
          >
            <div aria-hidden="true" className="mb-1.5 flex h-12 items-end gap-1 bg-[#100d0a] px-2 pb-1">
              {Array.from({ length: 14 }, (_, i) => {
                const depth =
                  0.35 +
                  0.6 * Math.abs(Math.sin(i * 0.9 + sensors.spatialLidar.distanceM)) *
                    (sensors.spatialLidar.obstacleDetected ? 0.75 : 1);
                return (
                  <span
                    key={i}
                    className="flex-1 bg-teal-400/85"
                    style={{ height: `${Math.round(depth * 100)}%` }}
                  />
                );
              })}
            </div>
            <Row label="Obstacle clearance" value={`${sensors.spatialLidar.distanceM.toFixed(1)} m`} />
            <Row
              label="Path"
              value={sensors.spatialLidar.pathClear ? 'CLEAR' : 'OBSTACLE'}
              valueClass={sensors.spatialLidar.pathClear ? 'text-emerald-300' : 'text-rescue-yellow'}
            />
          </Instrument>

          {/* Ultrasonic — ping rings */}
          <Instrument
            icon={<Activity className="h-4 w-4 text-teal-300" aria-hidden="true" />}
            title="Ultrasonic"
            status={sensors.ultrasonic.proximityAlert ? 'PROX ALERT' : 'NOMINAL'}
            statusClass={
              sensors.ultrasonic.proximityAlert
                ? 'bg-rescue-yellow text-black'
                : 'bg-command-bg text-gray-200'
            }
          >
            <div aria-hidden="true" className="mb-1.5 flex h-12 items-center gap-2 bg-[#100d0a] px-3">
              <span className="h-2.5 w-2.5 shrink-0 bg-rescue-orange" />
              {[0, 1, 2, 3, 4].map(i => (
                <span
                  key={i}
                  className="rounded-full border-2 border-teal-300"
                  style={{
                    width: 10 + i * 9,
                    height: 10 + i * 9,
                    opacity: Math.max(0.12, 1 - i * 0.2 - (5 - sensors.ultrasonic.obstacleDistanceM) * 0.08),
                  }}
                />
              ))}
            </div>
            <Row label="Proximity distance" value={`${sensors.ultrasonic.obstacleDistanceM.toFixed(1)} m`} />
            <Row
              label="Forward clearance"
              value={sensors.ultrasonic.clearPath ? 'CLEAR' : 'OBSTRUCTED'}
              valueClass={sensors.ultrasonic.clearPath ? 'text-emerald-300' : 'text-rescue-yellow'}
            />
          </Instrument>

          {/* Water depth — depth column (flood) / dry ground (earthquake) */}
          <Instrument
            icon={<Waves className="h-4 w-4 text-teal-300" aria-hidden="true" />}
            title={mode === 'FLOOD' ? 'Water depth' : 'Water depth'}
            status={
              sensors.waterDepth.highRisk
                ? 'DEEP / HIGH RISK'
                : sensors.waterDepth.depthM > 0
                  ? 'WADING ZONE'
                  : 'DRY GROUND'
            }
            statusClass={
              sensors.waterDepth.highRisk
                ? 'bg-rescue-red text-white'
                : sensors.waterDepth.depthM > 0
                  ? 'bg-teal-700 text-white'
                  : 'bg-command-bg text-gray-200'
            }
          >
            <div className="flex items-stretch gap-3">
              <div
                aria-hidden="true"
                className="relative h-16 w-10 shrink-0 overflow-hidden border border-command-border bg-[#100d0a]"
              >
                <span
                  className={`absolute inset-x-0 bottom-0 ${sensors.waterDepth.highRisk ? 'bg-rescue-red/80' : 'bg-teal-500/80'}`}
                  style={{ height: `${clampPct((sensors.waterDepth.depthM / 2.5) * 100)}%` }}
                />
                <span className="absolute inset-x-0 border-t-2 border-dashed border-rescue-yellow" style={{ bottom: '32%' }} />
              </div>
              <div className="min-w-0 flex-1 self-center">
                <Row
                  label="Depth"
                  value={`${sensors.waterDepth.depthM.toFixed(2)} m`}
                  valueClass={sensors.waterDepth.highRisk ? 'text-red-300' : 'text-teal-200'}
                />
                <Row
                  label="Chassis limit 0.8 m"
                  value={sensors.waterDepth.safeOperatingRange ? 'SAFE' : 'EXCEEDED'}
                  valueClass={sensors.waterDepth.safeOperatingRange ? 'text-emerald-300' : 'text-red-300'}
                />
              </div>
            </div>
          </Instrument>

          {/* Hazard monitor — risk stamp */}
          <Instrument
            icon={<ShieldAlert className="h-4 w-4 text-rescue-yellow" aria-hidden="true" />}
            title="Hazard monitor"
            status={sensors.hazard.hazardLevel}
            statusClass={
              sensors.hazard.hazardLevel === 'DANGEROUS'
                ? 'bg-rescue-red text-white'
                : sensors.hazard.hazardLevel === 'CAUTION'
                  ? 'bg-rescue-yellow text-black'
                  : 'bg-emerald-800 text-white'
            }
          >
            <div
              aria-hidden="true"
              className={`mb-1.5 flex h-12 items-center justify-center font-display text-xl font-bold uppercase tracking-widest ${
                sensors.hazard.hazardLevel === 'DANGEROUS'
                  ? 'hazard-stripes text-white [text-shadow:0_1px_3px_#000]'
                  : sensors.hazard.hazardLevel === 'CAUTION'
                    ? 'bg-rescue-yellow/20 text-rescue-yellow'
                    : 'bg-emerald-900/40 text-emerald-300'
              }`}
            >
              {sensors.hazard.hazardType.replace(/_/g, ' ')}
            </div>
            <Row label="Terrain risk score" value={`${sensors.hazard.riskScore} / 100`} />
            <Row label="Classification" value={sensors.hazard.hazardLevel} />
          </Instrument>
        </div>
      )}
    </section>
  );
};
