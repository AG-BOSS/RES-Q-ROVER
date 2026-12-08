// Manual Zone Inspection Modal for RES-Q ROVER
// Allows jury and operators to inspect raw sensor readings and fusion math for any sector

import React from 'react';
import { Zone, DisasterMode } from '../../types/simulation';
import { evaluateZonePriority } from '../../ai/adaptiveSearch';
import {
  X,
  MapPin,
  Cpu,
  Flame,
  Camera,
  Wind,
  Mic,
  Radar,
  ShieldAlert,
  Sparkles,
  Waves,
} from 'lucide-react';

interface ZoneInspectorModalProps {
  zone: Zone | null;
  roverRow: number;
  roverCol: number;
  mode: DisasterMode;
  onClose: () => void;
}

export const ZoneInspectorModal: React.FC<ZoneInspectorModalProps> = ({
  zone,
  roverRow,
  roverCol,
  mode,
  onClose,
}) => {
  if (!zone) return null;

  const priorityEval = evaluateZonePriority(zone, roverRow, roverCol, mode);
  const sensors = zone.sensorData;
  const fusion = zone.fusionResult;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80  animate-fade-in">
      <div className="bg-command-surface border border-command-border rounded-sm max-w-2xl w-full p-5 shadow-none text-gray-100 flex flex-col space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-command-border pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-sm bg-orange-950 border border-orange-800 flex items-center justify-center text-orange-400 font-mono font-bold text-base">
              {zone.id}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold font-mono text-white">
                  Sector Inspection: Zone {zone.id}
                </h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-command-surfaceLight text-gray-300 border border-command-border">
                  {zone.terrainType.replace('_', ' ')}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-mono">
                Coordinates: Row {zone.row + 1}, Column {zone.col + 1} • Status: {zone.searchStatus.replace('_', ' ')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-sm bg-command-surfaceLight hover:bg-command-border text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Fused Probability & Priority Overview */}
        <div className="grid grid-cols-3 gap-3 font-mono text-xs">
          <div className="bg-command-surfaceLight p-3 rounded-sm border border-command-border">
            <span className="text-[11px] text-gray-400 block">Est. Survivor Prob</span>
            <span
              className={`text-xl font-black ${
                zone.estimatedProbability >= 70
                  ? 'text-red-400'
                  : zone.estimatedProbability >= 40
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {zone.estimatedProbability}%
            </span>
          </div>

          <div className="bg-command-surfaceLight p-3 rounded-sm border border-command-border">
            <span className="text-[11px] text-gray-400 block">Hazard Threat Level</span>
            <span
              className={`text-xl font-black ${
                zone.hazardScore > 70
                  ? 'text-red-400'
                  : zone.hazardScore > 40
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {zone.hazardScore}%
            </span>
          </div>

          <div className="bg-command-surfaceLight p-3 rounded-sm border border-command-border">
            <span className="text-[11px] text-gray-400 block">AI Priority Score</span>
            <span className="text-xl font-black text-rescue-orange">
              {priorityEval.priorityScore} pts
            </span>
          </div>
        </div>

        {/* Priority Reason */}
        <div className="bg-amber-950/20 border border-amber-900/40 rounded-sm p-3 font-mono text-xs">
          <div className="flex items-center space-x-1.5 text-amber-400 font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Search Priority Rationale:</span>
          </div>
          <p className="text-gray-300 leading-relaxed text-[11px]">
            {priorityEval.decisionReasons.join(' • ')}
          </p>
        </div>

        {/* Detailed Sensor Telemetry in this Zone */}
        {sensors && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold font-mono text-gray-300 uppercase tracking-wider">
              Simulated Sensor Readings for Zone {zone.id}
            </h4>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              {/* Thermal */}
              <div className="bg-command-surfaceLight p-2 rounded-sm border border-command-border flex items-center justify-between">
                <div className="flex items-center space-x-2 text-rose-400">
                  <Flame className="w-4 h-4" />
                  <span>Thermal Infrared:</span>
                </div>
                <span className="font-bold text-gray-200">
                  {sensors.thermal.anomalyScore}% ({sensors.thermal.temperatureC.toFixed(1)}°C)
                </span>
              </div>

              {/* Audio */}
              <div className="bg-command-surfaceLight p-2 rounded-sm border border-command-border flex items-center justify-between">
                <div className="flex items-center space-x-2 text-amber-400">
                  <Mic className="w-4 h-4" />
                  <span>Acoustic Array:</span>
                </div>
                <span className="font-bold text-gray-200">
                  {sensors.audio.anomalyScore}% ({sensors.audio.soundType})
                </span>
              </div>

              {/* CO2 */}
              <div className="bg-command-surfaceLight p-2 rounded-sm border border-command-border flex items-center justify-between">
                <div className="flex items-center space-x-2 text-emerald-400">
                  <Wind className="w-4 h-4" />
                  <span>CO2 Delta:</span>
                </div>
                <span className="font-bold text-gray-200">
                  +{sensors.co2.deltaPpm} ppm (Score: {sensors.co2.confidenceContribution}%)
                </span>
              </div>

              {/* Spatial LiDAR */}
              <div className="bg-command-surfaceLight p-2 rounded-sm border border-command-border flex items-center justify-between">
                <div className="flex items-center space-x-2 text-rescue-orange">
                  <Radar className="w-4 h-4" />
                  <span>LiDAR Doppler:</span>
                </div>
                <span className="font-bold text-gray-200">
                  {sensors.spatialLidar.spatialAnomalyScore}% ({sensors.spatialLidar.microMotionDetected ? 'Bio-Motion' : 'Static'})
                </span>
              </div>

              {/* Optical Camera */}
              <div className="bg-command-surfaceLight p-2 rounded-sm border border-command-border flex items-center justify-between">
                <div className="flex items-center space-x-2 text-teal-400">
                  <Camera className="w-4 h-4" />
                  <span>Optical Camera:</span>
                </div>
                <span className="font-bold text-gray-200">
                  {sensors.optical.confidence}% (Obstruction: {Math.round(sensors.optical.obstructionFactor * 100)}%)
                </span>
              </div>

              {/* Hazard / Water Depth */}
              <div className="bg-command-surfaceLight p-2 rounded-sm border border-command-border flex items-center justify-between">
                <div className="flex items-center space-x-2 text-amber-400">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Hazard Status:</span>
                </div>
                <span className="font-bold text-gray-200">
                  {sensors.hazard.hazardLevel} ({sensors.hazard.riskScore}%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Ground Truth Details in Simulation */}
        <div className="bg-command-bg p-3 rounded-sm border border-command-border/70 font-mono text-[11px] text-gray-400 space-y-1">
          <div className="text-gray-300 font-bold">
            Simulated Ground Truth Classification:
          </div>
          <div>
            • Victim Present: <span className="text-gray-200">{zone.hasSurvivor ? 'YES (Survivor Candidate Present)' : 'NO'}</span>
          </div>
          {zone.survivorDetails && (
            <div>
              • Description: <span className="text-gray-200">{zone.survivorDetails.description}</span>
            </div>
          )}
          {zone.isDecoyAnomaly && (
            <div className="text-amber-300">
              • Decoy Anomaly: {zone.decoyDescription || 'Thermal heat pipe anomaly (False alarm test)'}
            </div>
          )}
        </div>

        <div className="pt-1 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-sm bg-command-surfaceLight hover:bg-command-border border border-command-border text-xs font-mono font-bold text-gray-200"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
