// Live Raw Sensor Telemetry Panel for RES-Q ROVER (Phase 1)
// Displays live simulated readings for all 8 sensor subsystems with zero AI/survivor probability assertions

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
} from 'lucide-react';

interface SensorTelemetryPanelProps {
  sensors: SensorTelemetry;
  mode: DisasterMode;
}

export const SensorTelemetryPanel: React.FC<SensorTelemetryPanelProps> = ({ sensors, mode }) => {
  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Radio className="w-4 h-4 text-telemetry-cyan animate-pulse" />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            On-Board Sensor Telemetry [8 Modalities]
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span>RAW DATA STREAM</span>
          </span>
        </div>
      </div>

      {/* 8 Sensors Grid (4 rows x 2 columns on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* 1. OPTICAL CAMERA */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Camera className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-mono text-[11px] font-semibold">1. Optical Camera</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.optical.visualStatus === 'CLEAR'
                  ? 'bg-emerald-900/60 text-emerald-300'
                  : sensors.optical.visualStatus === 'OBSTRUCTED'
                  ? 'bg-red-900/60 text-red-300'
                  : 'bg-slate-800 text-gray-400'
              }`}
            >
              {sensors.optical.visualStatus}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Clarity / Confidence:</span>
              <span className="text-gray-200 font-bold">{sensors.optical.confidence}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-sky-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${sensors.optical.confidence}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Obstruction Factor:</span>
              <span className={sensors.optical.obstructionFactor > 0.5 ? 'text-red-400' : 'text-emerald-400'}>
                {Math.round(sensors.optical.obstructionFactor * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* 2. THERMAL SENSOR (FLIR) */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              <span className="font-mono text-[11px] font-semibold">2. Thermal Sensor</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.thermal.status === 'STRONG'
                  ? 'bg-rose-900/60 text-rose-300'
                  : sensors.thermal.status === 'WEAK'
                  ? 'bg-amber-900/60 text-amber-300'
                  : 'bg-slate-800 text-gray-400'
              }`}
            >
              {sensors.thermal.status} SIGNATURE
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Thermal Anomaly:</span>
              <span className="text-rose-400 font-bold">{sensors.thermal.anomalyScore}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-rose-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${sensors.thermal.anomalyScore}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Surface / Ambient:</span>
              <span className="text-gray-200">
                {sensors.thermal.temperatureC.toFixed(1)}°C / {sensors.thermal.ambientTempC}°C
              </span>
            </div>
          </div>
        </div>

        {/* 3. CO2 SPECTROMETER */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Wind className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono text-[11px] font-semibold">3. CO2 Spectrometer</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.co2.elevated
                  ? 'bg-amber-900/70 text-amber-300'
                  : 'bg-emerald-950 text-emerald-400'
              }`}
            >
              {sensors.co2.elevated ? 'GAS ELEVATED' : 'BASELINE'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Current Gas Level:</span>
              <span className="text-emerald-300 font-bold">{sensors.co2.currentPpm} ppm</span>
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Baseline: {sensors.co2.baselinePpm} ppm</span>
              <span className={sensors.co2.deltaPpm > 100 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                Δ +{sensors.co2.deltaPpm} ppm
              </span>
            </div>
          </div>
        </div>

        {/* 4. ACOUSTIC ARRAY (AUDIO) */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Mic className="w-3.5 h-3.5 text-purple-400" />
              <span className="font-mono text-[11px] font-semibold">4. Audio Array</span>
            </div>
            <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-purple-950 text-purple-300">
              {sensors.audio.soundType.replace('_', ' ')}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Sound Anomaly:</span>
              <span className="text-purple-400 font-bold">{sensors.audio.anomalyScore}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${sensors.audio.anomalyScore}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Frequency &amp; Level:</span>
              <span className="text-gray-200">{sensors.audio.frequencyHz} Hz • {sensors.audio.decibels} dB</span>
            </div>
          </div>
        </div>

        {/* 5. SPATIAL LIDAR */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Radar className="w-3.5 h-3.5 text-telemetry-cyan" />
              <span className="font-mono text-[11px] font-semibold">5. Spatial LiDAR</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.spatialLidar.microMotionDetected
                  ? 'bg-red-950 text-red-300 border border-red-800'
                  : 'bg-slate-800 text-gray-400'
              }`}
            >
              {sensors.spatialLidar.microMotionDetected ? 'MICRO-MOTION' : 'STATIC RANGE'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Obstacle Clearance:</span>
              <span className="text-telemetry-cyan font-bold">{sensors.spatialLidar.distanceM.toFixed(1)} m</span>
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Path Status:</span>
              <span className={sensors.spatialLidar.pathClear ? 'text-emerald-400' : 'text-amber-400'}>
                {sensors.spatialLidar.pathClear ? 'PATH CLEAR' : 'OBSTACLE DETECTED'}
              </span>
            </div>
          </div>
        </div>

        {/* 6. ULTRASONIC RANGE */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Activity className="w-3.5 h-3.5 text-teal-400" />
              <span className="font-mono text-[11px] font-semibold">6. Ultrasonic Range</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.ultrasonic.proximityAlert
                  ? 'bg-amber-950 text-amber-300'
                  : 'bg-slate-800 text-gray-400'
              }`}
            >
              {sensors.ultrasonic.proximityAlert ? 'PROX ALERT' : 'NOMINAL'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Proximity Distance:</span>
              <span className="text-teal-300 font-bold">{sensors.ultrasonic.obstacleDistanceM.toFixed(1)} m</span>
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Forward Clearance:</span>
              <span className={sensors.ultrasonic.clearPath ? 'text-emerald-400' : 'text-amber-400'}>
                {sensors.ultrasonic.clearPath ? 'CLEAR' : 'OBSTRUCTED'}
              </span>
            </div>
          </div>
        </div>

        {/* 7. WATER DEPTH SONAR */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <Waves className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-mono text-[11px] font-semibold">7. Water Depth Sonar</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.waterDepth.highRisk
                  ? 'bg-red-950 text-red-300'
                  : sensors.waterDepth.depthM > 0.0
                  ? 'bg-blue-950 text-blue-300'
                  : 'bg-slate-800 text-gray-400'
              }`}
            >
              {sensors.waterDepth.highRisk ? 'DEEP / HIGH RISK' : sensors.waterDepth.depthM > 0 ? 'WADING ZONE' : 'DRY GROUND'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Water Depth:</span>
              <span className={`font-bold ${sensors.waterDepth.highRisk ? 'text-red-400' : 'text-blue-300'}`}>
                {sensors.waterDepth.depthM.toFixed(2)} m
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  sensors.waterDepth.highRisk ? 'bg-red-500' : 'bg-blue-400'
                }`}
                style={{ width: `${Math.min(100, (sensors.waterDepth.depthM / 2.5) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Chassis Threshold:</span>
              <span className={sensors.waterDepth.safeOperatingRange ? 'text-emerald-400' : 'text-red-400'}>
                {sensors.waterDepth.safeOperatingRange ? 'Safe Wading (≤0.8m)' : 'Exceeds Safety Range'}
              </span>
            </div>
          </div>
        </div>

        {/* 8. ENVIRONMENTAL HAZARD MONITOR */}
        <div className="bg-command-surfaceLight/80 rounded-lg p-2.5 border border-command-border flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center space-x-1.5 text-gray-300">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono text-[11px] font-semibold">8. Hazard Monitor</span>
            </div>
            <span
              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                sensors.hazard.hazardLevel === 'DANGEROUS'
                  ? 'bg-red-950 text-red-300'
                  : sensors.hazard.hazardLevel === 'CAUTION'
                  ? 'bg-amber-950 text-amber-300'
                  : 'bg-emerald-950 text-emerald-300'
              }`}
            >
              {sensors.hazard.hazardLevel}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-gray-400">
              <span>Terrain Risk Score:</span>
              <span className="text-amber-400 font-bold">{sensors.hazard.riskScore}%</span>
            </div>
            <div className="flex justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span>Classification:</span>
              <span className="text-gray-300 font-mono truncate">
                {sensors.hazard.hazardType ? sensors.hazard.hazardType.replace('_', ' ') : 'NOMINAL'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
