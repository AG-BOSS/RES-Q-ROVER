// AI Deep Scan & Survivor Confirmation Card for RES-Q ROVER (Phase 2C)
// Visualizes second-pass multi-spectral sensor re-sampling, delta calculations, and confirmation status

import React from 'react';
import { DeepScanResult } from '../../types/simulation';
import {
  Scan,
  ShieldCheck,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Activity,
  Info,
} from 'lucide-react';

interface DeepScanCardProps {
  deepScan: DeepScanResult | null;
  isScanning: boolean;
  activeZoneId?: string;
  selectedZoneId?: string;
}

export const DeepScanCard: React.FC<DeepScanCardProps> = ({
  deepScan,
  isScanning,
  activeZoneId,
  selectedZoneId,
}) => {
  // If actively deep scanning current zone
  const isActivelyScanningThisZone =
    isScanning && (!selectedZoneId || selectedZoneId === activeZoneId);

  const channels = deepScan
    ? [
        {
          name: 'Thermal Biometric',
          data: deepScan.sensorChanges.thermal,
          unit: 'score',
          detail: 'Body heat core persistence',
        },
        {
          name: 'Acoustic Harmonics',
          data: deepScan.sensorChanges.audio,
          unit: 'score',
          detail: 'Vocal/rhythmic cadence dwell',
        },
        {
          name: 'CO2 Differential',
          data: deepScan.sensorChanges.co2,
          unit: 'score',
          detail: 'Respiration delta above ambient',
        },
        {
          name: 'Spatial / LiDAR',
          data: deepScan.sensorChanges.spatial,
          unit: 'score',
          detail: 'Void space & micro-motion check',
        },
        {
          name: 'Optical Silhouette',
          data: deepScan.sensorChanges.camera,
          unit: '%',
          detail: 'Visual silhouette recognition',
        },
      ]
    : [];

  return (
    <div className="ops-panel p-3.5 flex flex-col space-y-3">
      {/* 1. Header: AI DEEP SCAN & Status Badge */}
      <div className="flex items-center justify-between border-b border-command-border pb-2">
        <div className="flex items-center space-x-2">
          <Scan className={`w-4 h-4 ${isActivelyScanningThisZone ? 'text-amber-400 animate-spin' : 'text-orange-400'}`} />
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Deep Scan — second look
          </h3>
        </div>
        <span
          className={`text-[11px] font-mono px-2 py-0.5 rounded border font-bold ${
            isActivelyScanningThisZone
              ? 'bg-amber-950/80 text-amber-300 border-amber-600 animate-pulse'
              : deepScan
              ? deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600'
                : 'bg-amber-950/80 text-amber-300 border-amber-600'
              : 'bg-command-surfaceLight text-gray-300 border-command-border'
          }`}
        >
          {isActivelyScanningThisZone
            ? 'SCANNING IN PROGRESS'
            : deepScan
            ? deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
              ? 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
              : 'UNRESOLVED ZONE'
            : 'STANDBY'}
        </span>
      </div>

      {/* 2. State Content */}
      {isActivelyScanningThisZone ? (
        /* ACTIVE SCANNING DWELL STATE */
        <div className="p-4 rounded-sm bg-amber-950/20 border border-amber-800/40 flex flex-col items-center justify-center text-center space-y-2.5">
          <div className="relative flex items-center justify-center">
            <div className="w-10 h-10 rounded-sm border-2 border-amber-500/40 border-t-amber-400 animate-spin" />
            <Activity className="w-5 h-5 text-amber-400 absolute animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-bold font-mono text-amber-300 uppercase tracking-wider block">
              DEEP SCAN IN PROGRESS — SECTOR {activeZoneId}
            </span>
            <p className="text-[11px] font-mono text-gray-400 mt-1 max-w-sm">
              Rover dwelling in-situ. Collecting 5-channel high-resolution corroborative biometric readings...
            </p>
          </div>
          <div className="flex items-center space-x-2 text-[11px] font-mono text-amber-400/80 bg-amber-950/60 px-2.5 py-1 rounded border border-amber-800/60">
            <span className="w-1.5 h-1.5 rounded-sm bg-amber-400 animate-ping" />
            <span>THERMAL · ACOUSTIC · CO2 · SPATIAL · OPTICAL</span>
          </div>
        </div>
      ) : deepScan ? (
        /* COMPLETED DEEP SCAN RESULTS */
        <div className="flex flex-col space-y-3">
          {/* Classification & Probability Comparison Banner */}
          <div
            className={`p-2.5 rounded-sm border flex items-center justify-between ${
              deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
                ? 'bg-emerald-950/30 border-emerald-700/60'
                : 'bg-amber-950/30 border-amber-700/60'
            }`}
          >
            <div>
              <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
                SECTOR {deepScan.zoneId} SECOND-PASS RESULT
              </span>
              <div className="flex items-center space-x-2 mt-0.5">
                {deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <span
                  className={`text-xs font-mono font-bold uppercase tracking-tight ${
                    deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
                      ? 'text-emerald-300'
                      : 'text-amber-300'
                  }`}
                >
                  {deepScan.status}
                </span>
              </div>
            </div>

            {/* Probability Delta: Initial -> Deep Scan */}
            <div className="text-right">
              <span className="text-[11px] font-mono text-gray-400 block uppercase">
                PROBABILITY RE-ASSESSMENT
              </span>
              <div className="flex items-baseline justify-end space-x-1.5 mt-0.5">
                <span className="text-xs font-mono text-gray-400 line-through">
                  {deepScan.initialProbability}%
                </span>
                <span className="text-xs font-mono text-gray-400">→</span>
                <span
                  className={`text-lg font-black font-mono ${
                    deepScan.deepScanProbability >= 75
                      ? 'text-emerald-400'
                      : deepScan.deepScanProbability >= 40
                      ? 'text-amber-400'
                      : 'text-gray-300'
                  }`}
                >
                  {deepScan.deepScanProbability}%
                </span>
                <span
                  className={`text-[11px] font-mono font-bold ${
                    deepScan.probabilityChange >= 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  ({deepScan.probabilityChange >= 0 ? '+' : ''}
                  {deepScan.probabilityChange}%)
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-mono">
            <div className="p-1.5 rounded bg-command-bg/80 border border-command-border">
              <span className="text-gray-400 block uppercase">EVIDENCE STRENGTH</span>
              <span className="text-orange-400 font-bold text-xs">
                {deepScan.deepScanEvidenceStrength}%{' '}
                <span className="text-[11px] text-gray-400">
                  (was {deepScan.initialEvidenceStrength}%)
                </span>
              </span>
            </div>
            <div className="p-1.5 rounded bg-command-bg/80 border border-command-border">
              <span className="text-gray-400 block uppercase">CONFIDENCE</span>
              <span
                className={`font-bold text-xs ${
                  deepScan.confidence === 'HIGH' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {deepScan.confidence}
              </span>
            </div>
            <div className="p-1.5 rounded bg-command-bg/80 border border-command-border">
              <span className="text-gray-400 block uppercase">BIOMETRICS</span>
              <span
                className={`font-bold text-xs ${
                  deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {deepScan.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE'
                  ? 'CORROBORATED'
                  : 'UNCORRELATED'}
              </span>
            </div>
          </div>

          {/* 5-Channel Re-assessment Table */}
          <div className="rounded-sm border border-command-border bg-command-bg/50 p-2">
            <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block mb-1.5">
              SECOND-PASS SENSOR CHANNELS (5 CHANNELS)
            </span>
            <div className="space-y-1.5">
              {channels.map(ch => {
                const isInc = ch.data.change === 'INCREASED';
                const isDec = ch.data.change === 'DECREASED';
                return (
                  <div
                    key={ch.name}
                    className="flex items-center justify-between p-1.5 rounded bg-command-surface/90 border border-command-border text-[11px] font-mono"
                  >
                    <div className="flex items-center space-x-1.5 flex-1 min-w-0 pr-2">
                      <span className="text-gray-300 font-semibold">
                        {ch.name}
                      </span>
                      <span className="text-gray-400 text-[11px]">
                        — {ch.detail}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-gray-400 text-[11px]">
                        {ch.data.initial} → {ch.data.updated} {ch.unit}
                      </span>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold border ${
                          isInc
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                            : isDec
                            ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                            : 'bg-command-surfaceLight text-slate-300 border-command-border'
                        }`}
                      >
                        {isInc && <ArrowUpRight className="w-3 h-3 mr-0.5 text-emerald-400" />}
                        {isDec && <ArrowDownRight className="w-3 h-3 mr-0.5 text-amber-400" />}
                        {!isInc && !isDec && <Minus className="w-3 h-3 mr-0.5 text-gray-400" />}
                        {ch.data.change}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* STANDBY / INACTIVE STATE */
        <div className="p-3.5 rounded-sm bg-command-bg/50 border border-command-border text-center flex flex-col items-center justify-center space-y-1">
          <Scan className="w-5 h-5 text-gray-400 mb-0.5" />
          <span className="text-xs font-mono font-medium text-gray-300">
            {selectedZoneId ? `No Deep Scan result for sector ${selectedZoneId}.` : 'Deep Scan not required — evidence below trigger threshold.'}
          </span>
          <p className="text-[11px] font-mono text-gray-400 max-w-sm">
            Automatically initiates secondary multi-spectral dwell when sector survivor probability reaches ≥ 70% or evidence strength reaches ≥ 65%.
          </p>
        </div>
      )}

      {/* 3. Mandatory Safety Disclaimer */}
      <div className="border-t border-command-border pt-1.5 flex items-center justify-center space-x-1 text-[11px] font-mono text-gray-400">
        <Info className="w-3 h-3 text-gray-400 shrink-0" />
        <span>Simulated proof-of-concept — not real survivor confirmation.</span>
      </div>
    </div>
  );
};
