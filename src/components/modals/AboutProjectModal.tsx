// About RES-Q ROVER Modal (Hackathon Documentation, Physical Architecture & Prototype Scope)

import React, { useState } from 'react';
import { X, Radio, Cpu, ShieldAlert, Layers, HardDrive, Network, CheckCircle2, AlertTriangle } from 'lucide-react';

interface AboutProjectModalProps {
  onClose: () => void;
}

export const AboutProjectModal: React.FC<AboutProjectModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'INNOVATION' | 'HARDWARE' | 'LIMITATIONS'>('OVERVIEW');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-command-surface border border-command-border rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-gray-100 flex flex-col space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-command-border pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-mono text-white">
                RES-Q ROVER System Architecture & Documentation
              </h3>
              <p className="text-[11px] text-gray-400 font-mono">
                Global Innovation Hackathon 2026 • Digital Proof-of-Concept
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-command-surfaceLight hover:bg-command-border text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-command-border pb-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'OVERVIEW'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Problem & Solution
          </button>
          <button
            onClick={() => setActiveTab('INNOVATION')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'INNOVATION'
                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Core Innovation
          </button>
          <button
            onClick={() => setActiveTab('HARDWARE')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'HARDWARE'
                ? 'bg-purple-950 text-purple-300 border border-purple-800'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Future Physical Integration
          </button>
          <button
            onClick={() => setActiveTab('LIMITATIONS')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'LIMITATIONS'
                ? 'bg-rose-950 text-rose-300 border border-rose-800'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Prototype Scope & Ethics
          </button>
        </div>

        {/* Tab Content */}
        <div className="text-xs font-mono text-gray-300 space-y-3 leading-relaxed">
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-3">
              <div className="bg-command-surfaceLight p-3.5 rounded-xl border border-command-border space-y-1.5">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-xs">
                  The Disaster Search & Rescue Problem
                </h4>
                <p className="text-gray-300 text-[11.5px]">
                  During earthquakes and flood catastrophes, first responders face the critical 72-hour golden survival window. Victims are often buried beneath impenetrable structural rubble or stranded in flooded zones with treacherous debris. Manual search is dangerously slow and places rescue crews at immense risk of secondary collapses, toxic gas leaks, and flash currents.
                </p>
              </div>

              <div className="bg-command-surfaceLight p-3.5 rounded-xl border border-command-border space-y-1.5">
                <h4 className="font-bold text-cyan-400 uppercase tracking-wider text-xs">
                  The RES-Q ROVER Solution
                </h4>
                <p className="text-gray-300 text-[11.5px]">
                  RES-Q ROVER is an autonomous adaptive AI rescue system that shifts the paradigm from simple sensor gathering to <strong>intelligent decision triage</strong>. Rather than slowly scanning every square meter sequentially, the rover performs real-time multi-spectral sensor fusion, projects survivor probability across neighboring sectors, avoids hazardous collapse zones, and prioritizes navigation toward areas with the highest life-sign probability.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-lg bg-command-bg border border-command-border">
                  <span className="text-amber-400 font-bold block mb-1">Earthquake Mode</span>
                  <p className="text-[10.5px] text-gray-400">
                    Optimized for subterranean rubble voids, acoustic knocking extraction, FLIR thermal gaps, and auxiliary CO2 gas pooling.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-command-bg border border-command-border">
                  <span className="text-blue-400 font-bold block mb-1">Flood Mode</span>
                  <p className="text-[10.5px] text-gray-400">
                    Optimized for bathymetric sonar depth awareness, safe wading corridors, rooftop visual tracking, and submerged structure obstacles.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'INNOVATION' && (
            <div className="space-y-2.5">
              <div className="text-gray-200 font-bold">
                Why RES-Q ROVER is an Innovation (Beyond "a robot with sensors"):
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-command-surfaceLight border border-command-border">
                  <span className="text-cyan-400 font-bold block">1. Adaptive Multi-Objective Utility Prioritization</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Selects search targets based on mathematical utility: Survivor Probability + Revisit Urgency - Hazard Risk - Traversal Cost + Accessibility.
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-command-surfaceLight border border-command-border">
                  <span className="text-cyan-400 font-bold block">2. Deep Scan Multi-Pass Verification</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Prevents false alerts from machinery or hot pipes. When suspicion exceeds 65%, the rover slows down and performs multi-spectral corroboration before dispatching emergency teams.
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-command-surfaceLight border border-command-border">
                  <span className="text-cyan-400 font-bold block">3. Auxiliary CO2 Gas Delta Modeling</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Never treats fixed CO2 levels as human confirmation. Calibrates local ambient baselines and evaluates biological diffusion deltas (Δppm).
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-command-surfaceLight border border-command-border">
                  <span className="text-cyan-400 font-bold block">4. Unresolved Sector Memory & Revisit Stack</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Remembers inconclusive readings (40–69%) and systematically revisits them from alternate angles after clearing high-urgency targets.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'HARDWARE' && (
            <div className="space-y-3">
              <div className="p-3 bg-command-surfaceLight rounded-xl border border-command-border">
                <h4 className="font-bold text-purple-400 uppercase tracking-wider text-xs mb-1">
                  Physical Hardware Integration Roadmap
                </h4>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  This digital prototype represents the AI software brain and autonomous decision core. It is architected to interface seamlessly with physical robotics hardware through a ROS 2 (Robot Operating System) abstraction layer:
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                <div className="p-2.5 bg-command-bg rounded-lg border border-command-border space-y-1">
                  <span className="text-cyan-300 font-bold block">• Compute Unit:</span>
                  <span className="text-gray-400">NVIDIA Jetson Orin Nano / Raspberry Pi 5 with TPU coprocessor</span>
                </div>
                <div className="p-2.5 bg-command-bg rounded-lg border border-command-border space-y-1">
                  <span className="text-cyan-300 font-bold block">• Thermal Sensor:</span>
                  <span className="text-gray-400">FLIR Lepton 3.5 Radiometric LWIR Core (160x120 resolution)</span>
                </div>
                <div className="p-2.5 bg-command-bg rounded-lg border border-command-border space-y-1">
                  <span className="text-cyan-300 font-bold block">• CO2 Spectrometry:</span>
                  <span className="text-gray-400">Sensirion SCD41 Photoacoustic NDIR Sensor (±40ppm accuracy)</span>
                </div>
                <div className="p-2.5 bg-command-bg rounded-lg border border-command-border space-y-1">
                  <span className="text-cyan-300 font-bold block">• Acoustic Array:</span>
                  <span className="text-gray-400">ReSpeaker 4-Mic Circular Array with DSP beamforming</span>
                </div>
                <div className="p-2.5 bg-command-bg rounded-lg border border-command-border space-y-1">
                  <span className="text-cyan-300 font-bold block">• Spatial LiDAR:</span>
                  <span className="text-gray-400">RPLiDAR S2 360° 2D/3D Laser Scanner (30m range)</span>
                </div>
                <div className="p-2.5 bg-command-bg rounded-lg border border-command-border space-y-1">
                  <span className="text-cyan-300 font-bold block">• Telemetry & Mesh:</span>
                  <span className="text-gray-400">SX1262 LoRa 915MHz Mesh Relay + 5G/LTE Sub-GHz Fallback</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'LIMITATIONS' && (
            <div className="space-y-3">
              <div className="bg-rose-950/30 border border-rose-800/60 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center space-x-2 text-rose-400 font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Prototype Scope & Scientific Integrity Disclaimer</span>
                </div>
                <p className="text-[11px] text-gray-300">
                  This project is a <strong>functional digital proof-of-concept and software simulation</strong> created for the Global Innovation Hackathon 2026.
                </p>
              </div>

              <div className="space-y-2 text-[11px] text-gray-400">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Simulated Probability:</strong> Survivor probabilities are calculated algorithmic estimates demonstrating multi-sensor fusion, not clinically validated diagnostic vitals.
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>CO2 Auxiliary Role:</strong> Elevated CO2 is modeled as auxiliary corroboration and can never independently confirm human presence due to natural organic decay and fire byproducts.
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Real-World Requirements:</strong> Actual physical deployment requires ruggedization, physical sensor calibration against environmental interference, safety certifications, and field testing with search-and-rescue agencies.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Close Button */}
        <div className="pt-2 flex justify-end border-t border-command-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-command-surfaceLight hover:bg-command-border border border-command-border text-xs font-mono font-bold text-gray-200"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </div>
  );
};
