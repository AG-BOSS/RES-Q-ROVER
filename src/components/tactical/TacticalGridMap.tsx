// Tactical Disaster Map Canvas for RES-Q ROVER (Phase 1: Deterministic Coverage & Smooth Rover Motion)

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { DisasterMode, Zone, RoverKinematics, RoverState } from '../../types/simulation';
import { COL_LETTERS } from '../../simulation/disasterEnvironment';
import { ZoomIn, ZoomOut, Compass, MapPin, Eye, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface TacticalGridMapProps {
  grid: Zone[][];
  mode: DisasterMode;
  roverKinematics: RoverKinematics;
  roverState: RoverState;
  targetZone?: Zone | null;
  onSelectZone: (zone: Zone) => void;
  selectedZoneId?: string;
}

export const TacticalGridMap: React.FC<TacticalGridMapProps> = ({
  grid,
  mode,
  roverKinematics,
  roverState,
  targetZone,
  onSelectZone,
  selectedZoneId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showRadarBeam, setShowRadarBeam] = useState<boolean>(true);
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);

  // Radar sweep angle state for smooth 60fps animation
  const animFrameRef = useRef<number | null>(null);
  const sweepAngleRef = useRef<number>(0);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const padding = 34;
    const bottomLegendClearance = 44;
    const mapSize = Math.min(width - padding * 2, height - padding * 2 - bottomLegendClearance) * zoomLevel;
    const originX = (width - mapSize) / 2;
    const originY = Math.max(24, (height - bottomLegendClearance - mapSize) / 2);
    const cellSize = mapSize / 6;

    // Grid coordinates font
    ctx.font = '600 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Draw Column Headers (A - F)
    for (let c = 0; c < 6; c++) {
      const x = originX + c * cellSize + cellSize / 2;
      ctx.fillStyle = '#64748b';
      ctx.fillText(COL_LETTERS[c], x, originY - 14);
    }

    // Draw Row Headers (1 - 6)
    for (let r = 0; r < 6; r++) {
      const y = originY + r * cellSize + cellSize / 2;
      ctx.fillStyle = '#64748b';
      ctx.fillText((r + 1).toString(), originX - 16, y);
    }

    // Draw Grid Cells
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const zone = grid[r]?.[c];
        if (!zone) continue;

        const cellX = originX + c * cellSize;
        const cellY = originY + r * cellSize;
        const isVisited = zone.searchStatus !== 'UNSEARCHED';
        const isBlocked = !zone.isAccessible;

        // Base cell background based on Disaster Mode & Terrain
        let fillStyle = '#0b111c';

        if (mode === 'EARTHQUAKE') {
          if (zone.terrainType === 'COLLAPSED_SLAB') fillStyle = '#261b17';
          else if (zone.terrainType === 'RUBBLE') fillStyle = '#1c1917';
          else if (zone.terrainType === 'CAVITY_VOID') fillStyle = '#171424';
          else fillStyle = '#0d131f';
        } else {
          // FLOOD MODE
          if (zone.terrainType === 'WATER_DEEP') fillStyle = '#091c36';
          else if (zone.terrainType === 'WATER_SHALLOW') fillStyle = '#0c243f';
          else if (zone.terrainType === 'SUBMERGED_STRUCTURE') fillStyle = '#152538';
          else fillStyle = '#0e1e2f';
        }

        // Phase 2D: Determine operational zone state and metrics
        const finalProb = isVisited
          ? (zone.finalProbability ?? zone.deepScanResult?.deepScanProbability ?? zone.survivorAssessment?.survivorProbability ?? null)
          : null;

        const isDeepScanCandidate =
          zone.searchStatus === 'HIGH_CONFIDENCE_SURVIVOR_CANDIDATE' ||
          zone.deepScanResult?.status === 'HIGH-CONFIDENCE SURVIVOR CANDIDATE';

        const isUnresolved =
          zone.searchStatus === 'UNRESOLVED' ||
          zone.deepScanResult?.status === 'UNRESOLVED ZONE';

        const isHighProb = !isDeepScanCandidate && !isUnresolved && finalProb !== null && finalProb >= 70;
        const isModEvidence = !isDeepScanCandidate && !isUnresolved && finalProb !== null && finalProb >= 40 && finalProb < 70;
        const isLowEvidence = !isDeepScanCandidate && !isUnresolved && finalProb !== null && finalProb < 40;

        // Apply distinct Phase 2D Status Tinting
        if (isBlocked) {
          fillStyle = 'rgba(239, 68, 68, 0.18)';
        } else if (isDeepScanCandidate) {
          fillStyle = 'rgba(16, 185, 129, 0.22)';
        } else if (isUnresolved) {
          fillStyle = 'rgba(245, 158, 11, 0.20)';
        } else if (isHighProb) {
          fillStyle = 'rgba(244, 63, 94, 0.20)';
        } else if (isModEvidence) {
          fillStyle = 'rgba(234, 179, 8, 0.16)';
        } else if (isLowEvidence) {
          fillStyle = mode === 'EARTHQUAKE' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(56, 189, 248, 0.12)';
        } else if (zone.hazardScore >= 70) {
          fillStyle = 'rgba(239, 68, 68, 0.14)';
        }

        ctx.fillStyle = fillStyle;
        ctx.fillRect(cellX, cellY, cellSize, cellSize);

        // Blocked / Impassable Diagonal Stripe Hatch
        if (isBlocked) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(cellX, cellY, cellSize, cellSize);
          ctx.clip();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.lineWidth = 2;
          for (let i = -cellSize; i < cellSize * 2; i += 12) {
            ctx.beginPath();
            ctx.moveTo(cellX + i, cellY);
            ctx.lineTo(cellX + i + cellSize, cellY + cellSize);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Draw Cell Border & Target Highlight
        const isHovered = hoveredZoneId === zone.id;
        const isSelected = selectedZoneId === zone.id;
        const isTarget = Boolean(targetZone && targetZone.id === zone.id);

        if (isSelected) {
          ctx.strokeStyle = '#00f0ff';
          ctx.lineWidth = 2.5;
        } else if (isTarget) {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2.0;
        } else if (isDeepScanCandidate) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.8;
        } else if (isUnresolved) {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.6;
        } else if (isHighProb) {
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.8)';
          ctx.lineWidth = 1.5;
        } else if (isHovered) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
        } else if (isVisited) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.2;
        } else if (zone.hazardScore >= 70) {
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
          ctx.lineWidth = 1.2;
        } else {
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1;
        }
        ctx.strokeRect(cellX, cellY, cellSize, cellSize);

        // Subtle Target Corner Reticle Brackets
        if (isTarget && !isBlocked) {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          const tickLen = Math.min(8, cellSize * 0.2);
          // Top-Left
          ctx.beginPath();
          ctx.moveTo(cellX + 2, cellY + 2 + tickLen);
          ctx.lineTo(cellX + 2, cellY + 2);
          ctx.lineTo(cellX + 2 + tickLen, cellY + 2);
          // Top-Right
          ctx.moveTo(cellX + cellSize - 2 - tickLen, cellY + 2);
          ctx.lineTo(cellX + cellSize - 2, cellY + 2);
          ctx.lineTo(cellX + cellSize - 2, cellY + 2 + tickLen);
          // Bottom-Left
          ctx.moveTo(cellX + 2, cellY + cellSize - 2 - tickLen);
          ctx.lineTo(cellX + 2, cellY + cellSize - 2);
          ctx.lineTo(cellX + 2 + tickLen, cellY + cellSize - 2);
          // Bottom-Right
          ctx.moveTo(cellX + cellSize - 2 - tickLen, cellY + cellSize - 2);
          ctx.lineTo(cellX + cellSize - 2, cellY + cellSize - 2);
          ctx.lineTo(cellX + cellSize - 2, cellY + cellSize - 2 - tickLen);
          ctx.stroke();
        }

        // Draw terrain texture indicators
        if (mode === 'EARTHQUAKE' && zone.terrainType === 'RUBBLE') {
          ctx.fillStyle = '#475569';
          ctx.fillRect(cellX + cellSize * 0.25, cellY + cellSize * 0.35, 4, 3);
          ctx.fillRect(cellX + cellSize * 0.65, cellY + cellSize * 0.65, 5, 4);
          ctx.fillRect(cellX + cellSize * 0.75, cellY + cellSize * 0.25, 3, 3);
        } else if (mode === 'FLOOD' && zone.terrainType === 'WATER_DEEP') {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cellX + cellSize * 0.2, cellY + cellSize * 0.55);
          ctx.quadraticCurveTo(cellX + cellSize * 0.4, cellY + cellSize * 0.45, cellX + cellSize * 0.6, cellY + cellSize * 0.55);
          ctx.stroke();
        }

        // Dynamic proportional text layout based on cellSize to guarantee zero overlap
        const topY = cellY + Math.max(9, Math.round(cellSize * 0.17));
        const centerY = cellY + Math.round(cellSize * 0.5);
        const bottomY = cellY + cellSize - Math.max(6, Math.round(cellSize * 0.12));

        const topFontSize = Math.max(8.5, Math.min(10.5, Math.round(cellSize * 0.15)));
        const centerFontSize = Math.max(8, Math.min(10, Math.round(cellSize * 0.145)));
        const bottomFontSize = Math.max(7, Math.min(8.5, Math.round(cellSize * 0.12)));

        // Top Row: Zone Label (Left) & Final Survivor Probability (Right, Assessed Only!)
        ctx.fillStyle = isVisited ? '#cbd5e1' : '#64748b';
        ctx.font = `600 ${topFontSize}px JetBrains Mono, monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(zone.id, cellX + Math.max(5, cellSize * 0.08), topY);

        if (isVisited && finalProb !== null && !isBlocked) {
          ctx.fillStyle = finalProb >= 70 ? '#f43f5e' : finalProb >= 40 ? '#f59e0b' : '#38bdf8';
          ctx.font = `700 ${topFontSize}px JetBrains Mono, monospace`;
          ctx.textAlign = 'right';
          ctx.fillText(`${finalProb}%`, cellX + cellSize - Math.max(5, cellSize * 0.08), topY);
        }

        // Center: Primary Operational Status Badge (Clean & Non-overlapping)
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (isBlocked) {
          ctx.fillStyle = '#ef4444';
          ctx.font = `700 ${centerFontSize}px JetBrains Mono, monospace`;
          ctx.fillText('BLOCKED', cellX + cellSize / 2, centerY);
        } else if (isTarget) {
          ctx.fillStyle = '#f59e0b';
          ctx.font = `700 ${centerFontSize}px JetBrains Mono, monospace`;
          ctx.fillText('🎯 TARGET', cellX + cellSize / 2, centerY);
        } else if (!isVisited) {
          if (zone.hazardScore >= 70) {
            ctx.fillStyle = '#ef4444';
            ctx.font = `700 ${centerFontSize * 0.95}px JetBrains Mono, monospace`;
            ctx.fillText('⚠ HAZARD', cellX + cellSize / 2, centerY);
          } else {
            ctx.fillStyle = '#475569';
            ctx.font = `600 ${centerFontSize * 0.9}px JetBrains Mono, monospace`;
            ctx.fillText('UNSEARCHED', cellX + cellSize / 2, centerY);
          }
        } else {
          // Visited sector states
          if (isDeepScanCandidate) {
            ctx.fillStyle = '#10b981';
            ctx.font = `700 ${centerFontSize}px JetBrains Mono, monospace`;
            ctx.fillText('✦ CANDIDATE', cellX + cellSize / 2, centerY);
          } else if (isUnresolved) {
            ctx.fillStyle = '#f59e0b';
            ctx.font = `700 ${centerFontSize}px JetBrains Mono, monospace`;
            ctx.fillText('? UNRESOLVED', cellX + cellSize / 2, centerY);
          } else if (isHighProb) {
            ctx.fillStyle = '#f43f5e';
            ctx.font = `700 ${centerFontSize}px JetBrains Mono, monospace`;
            ctx.fillText('★ HIGH PROB', cellX + cellSize / 2, centerY);
          } else if (isModEvidence) {
            ctx.fillStyle = '#f59e0b';
            ctx.font = `700 ${centerFontSize * 0.95}px JetBrains Mono, monospace`;
            ctx.fillText('◈ MOD EVIDENCE', cellX + cellSize / 2, centerY);
          } else {
            ctx.fillStyle = '#38bdf8';
            ctx.font = `700 ${centerFontSize * 0.9}px JetBrains Mono, monospace`;
            ctx.fillText('✓ LOW EVIDENCE', cellX + cellSize / 2, centerY);
          }
        }

        // Bottom Row: Independent Hazard Severity Warning (Separate from survivor probability)
        if (!isBlocked) {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (zone.hazardScore >= 70) {
            ctx.fillStyle = '#ef4444';
            ctx.font = `700 ${bottomFontSize}px JetBrains Mono, monospace`;
            ctx.fillText('⚠ HIGH HAZARD', cellX + cellSize / 2, bottomY);
          } else if (zone.hazardScore >= 40) {
            ctx.fillStyle = '#f59e0b';
            ctx.font = `600 ${bottomFontSize}px JetBrains Mono, monospace`;
            ctx.fillText('⚠ MOD HAZARD', cellX + cellSize / 2, bottomY);
          }
        }
      }
    }

    // Draw Breadcrumb Path Trail
    if (roverKinematics.pathTrail.length > 1) {
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();

      roverKinematics.pathTrail.forEach((pt, idx) => {
        const px = originX + pt.x * cellSize + cellSize / 2;
        const py = originY + pt.y * cellSize + cellSize / 2;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Rover Position & Sprite
    const roverScreenX = originX + roverKinematics.x * cellSize + cellSize / 2;
    const roverScreenY = originY + roverKinematics.y * cellSize + cellSize / 2;

    ctx.save();
    ctx.translate(roverScreenX, roverScreenY);

    // Dynamic Sensor Radar Sweep Cone & Deep Scan Wave
    if (showRadarBeam && (roverState === 'SEARCHING' || roverState === 'IDLE' || roverState === 'PAUSED' || roverState === 'DEEP_SCAN')) {
      sweepAngleRef.current += roverState === 'DEEP_SCAN' ? 0.08 : 0.04;
      const beamAngle = sweepAngleRef.current;
      const beamSpread = roverState === 'DEEP_SCAN' ? 0.9 : 0.55; // Radians
      const beamLength = cellSize * (roverState === 'DEEP_SCAN' ? 1.4 : 1.3);

      const gradient = ctx.createRadialGradient(0, 0, 4, 0, 0, beamLength);
      if (roverState === 'DEEP_SCAN') {
        gradient.addColorStop(0, 'rgba(245, 158, 11, 0.6)');
        gradient.addColorStop(0.6, 'rgba(0, 240, 255, 0.25)');
        gradient.addColorStop(1, 'rgba(245, 158, 11, 0)');
      } else {
        gradient.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
        gradient.addColorStop(0.7, 'rgba(0, 240, 255, 0.15)');
        gradient.addColorStop(1, 'rgba(0, 240, 255, 0)');
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, beamLength, beamAngle - beamSpread, beamAngle + beamSpread);
      ctx.closePath();
      ctx.fill();

      // Concentric dwell pulse during DEEP_SCAN
      if (roverState === 'DEEP_SCAN') {
        const pulseR = (sweepAngleRef.current * 20) % (cellSize * 0.85);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Orient Rover to its Heading
    ctx.rotate(roverKinematics.headingRad);

    // 1. Rover Tracks / Wheels
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-17, -14, 34, 6); // Left track
    ctx.fillRect(-17, 8, 34, 6);   // Right track

    // Track Treads
    ctx.fillStyle = '#475569';
    for (let t = -15; t <= 13; t += 5) {
      ctx.fillRect(t, -14, 2, 6);
      ctx.fillRect(t, 8, 2, 6);
    }

    // 2. Chassis Body
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-15, -9, 30, 18, 4);
    ctx.fill();
    ctx.stroke();

    // 3. Sensor Turret & LiDAR Dome
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Front Optical / Thermal Lens
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.arc(11, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Blinking telemetry antenna LED
    const blinkOn = Math.floor(Date.now() / 400) % 2 === 0;
    ctx.fillStyle = roverState === 'SEARCHING' ? (blinkOn ? '#10b981' : '#047857') : '#94a3b8';
    ctx.beginPath();
    ctx.arc(-9, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Request next animation frame
    animFrameRef.current = requestAnimationFrame(drawMap);
  }, [
    grid,
    mode,
    roverKinematics,
    roverState,
    targetZone,
    showRadarBeam,
    hoveredZoneId,
    selectedZoneId,
    zoomLevel,
  ]);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(drawMap);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [drawMap]);

  // Handle Canvas Click to select/inspect zone
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const padding = 34;
    const bottomLegendClearance = 44;
    const mapSize = Math.min(canvas.width - padding * 2, canvas.height - padding * 2 - bottomLegendClearance) * zoomLevel;
    const originX = (canvas.width - mapSize) / 2;
    const originY = Math.max(24, (canvas.height - bottomLegendClearance - mapSize) / 2);
    const cellSize = mapSize / 6;

    const col = Math.floor((clickX - originX) / cellSize);
    const row = Math.floor((clickY - originY) / cellSize);

    if (col >= 0 && col < 6 && row >= 0 && row < 6) {
      const clickedZone = grid[row]?.[col];
      if (clickedZone) {
        onSelectZone(clickedZone);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const moveX = e.clientX - rect.left;
    const moveY = e.clientY - rect.top;

    const padding = 34;
    const bottomLegendClearance = 44;
    const mapSize = Math.min(canvas.width - padding * 2, canvas.height - padding * 2 - bottomLegendClearance) * zoomLevel;
    const originX = (canvas.width - mapSize) / 2;
    const originY = Math.max(24, (canvas.height - bottomLegendClearance - mapSize) / 2);
    const cellSize = mapSize / 6;

    const col = Math.floor((moveX - originX) / cellSize);
    const row = Math.floor((moveY - originY) / cellSize);

    if (col >= 0 && col < 6 && row >= 0 && row < 6) {
      setHoveredZoneId(grid[row]?.[col]?.id || null);
    } else {
      setHoveredZoneId(null);
    }
  };

  // Adjust canvas pixel density on mount and resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="bg-command-surface rounded-xl border border-command-border p-3.5 shadow-xl flex flex-col flex-1 h-full min-h-[520px]">
      {/* Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-command-border pb-2.5 mb-2">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-telemetry-cyan" />
          <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            Tactical Disaster Search Grid [6x6 Sectors]
          </h2>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowRadarBeam(!showRadarBeam)}
            className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-all ${
              showRadarBeam
                ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                : 'bg-command-surfaceLight text-gray-400 border-command-border'
            }`}
            title="Toggle Sensor Radar Cone"
          >
            RADAR: {showRadarBeam ? 'ON' : 'OFF'}
          </button>

          <div className="flex items-center space-x-1 bg-command-bg rounded-lg border border-command-border p-0.5">
            <button
              onClick={() => setZoomLevel(prev => Math.max(0.8, prev - 0.1))}
              className="p-1 hover:bg-command-surfaceLight rounded text-gray-400 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-gray-400 px-1">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(prev => Math.min(1.4, prev + 0.1))}
              className="p-1 hover:bg-command-surfaceLight rounded text-gray-400 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        ref={containerRef}
        className="flex-1 w-full relative min-h-[460px] bg-command-bg/90 rounded-lg overflow-hidden border border-command-border/60 flex items-center justify-center cursor-crosshair"
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredZoneId(null)}
          className="w-full h-full block"
        />

        {/* Phase 2D: Tactical Command Map Legend */}
        <div className="absolute bottom-2 left-2 right-2 bg-command-surface/95 backdrop-blur-md border border-command-border/90 px-3 py-1.5 rounded-lg text-[9.5px] font-mono text-gray-300 flex flex-wrap items-center justify-between gap-y-1 shadow-2xl pointer-events-none">
          {/* Status Group */}
          <div className="flex items-center space-x-2">
            <span className="text-gray-500 font-bold uppercase tracking-wider text-[8.5px]">STATUS:</span>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-sm bg-cyan-500/30 border border-cyan-400" />
              <span>Searched</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-sm bg-slate-800 border border-slate-700" />
              <span>Unsearched</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-sm bg-amber-500/30 border border-amber-400" />
              <span>Target</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-sm bg-red-900/60 border border-red-500" />
              <span>Blocked</span>
            </div>
          </div>

          {/* Probability Level */}
          <div className="flex items-center space-x-2 border-l border-command-border/80 pl-2">
            <span className="text-gray-500 font-bold uppercase tracking-wider text-[8.5px]">PROBABILITY:</span>
            <span className="text-rose-400 font-bold">High (≥70%)</span>
            <span className="text-amber-400 font-bold">Mod (40–69%)</span>
            <span className="text-cyan-400 font-bold">Low (0–39%)</span>
          </div>

          {/* Deep Scan / Unresolved */}
          <div className="flex items-center space-x-2 border-l border-command-border/80 pl-2">
            <span className="text-gray-500 font-bold uppercase tracking-wider text-[8.5px]">CANDIDATE STATE:</span>
            <span className="text-emerald-400 font-bold">✦ Candidate</span>
            <span className="text-amber-400 font-bold">? Unresolved</span>
          </div>

          {/* Hazard Level */}
          <div className="flex items-center space-x-2 border-l border-command-border/80 pl-2">
            <span className="text-gray-500 font-bold uppercase tracking-wider text-[8.5px]">HAZARD:</span>
            <span className="text-red-400 font-bold">⚠ High (≥70)</span>
            <span className="text-amber-400 font-bold">⚠ Mod (40–69)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
