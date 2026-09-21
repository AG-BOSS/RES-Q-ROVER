// 5 Pre-scripted Hackathon Scenarios for RES-Q ROVER Jury Demonstrations
// Each scenario configures reproducible environment states and target mission dynamics

import { DisasterMode, Zone } from '../types/simulation';
import { createEarthquakeGrid, createFloodGrid } from './disasterEnvironment';

export interface DemoScenario {
  id: string;
  title: string;
  disasterMode: DisasterMode;
  badge: string;
  summary: string;
  primaryZoneId: string;
  expectedOutcome: string;
  setupGrid: () => Zone[][];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'SCENARIO_1_HIDDEN_SURVIVOR',
    title: 'Earthquake: Hidden Survivor Under Rubble',
    disasterMode: 'EARTHQUAKE',
    badge: 'Multi-Sensor Fusion',
    summary:
      'Survivor completely obscured by collapsed concrete slab. Camera optical feed is 0% (blind), but Thermal (86%), Acoustic rhythmic knocking (80%), and elevated CO2 (+310 ppm) fuse to 88%. Rover enters Deep Scan and issues Emergency Rescue Alert.',
    primaryZoneId: 'C3',
    expectedOutcome: 'Deep Scan confirms survivor (93%) despite 0% optical visibility.',
    setupGrid: () => {
      const grid = createEarthquakeGrid();
      // Ensure rover starts adjacent at B3
      return grid;
    },
  },
  {
    id: 'SCENARIO_2_FALSE_ALARM',
    title: 'Earthquake: False Alarm Decoy Rejection',
    disasterMode: 'EARTHQUAKE',
    badge: 'Sensor Cross-Checking',
    summary:
      'Sub-floor thermal heat pipe at B2 radiates 86% infrared anomaly. A conventional single-sensor system would trigger a false alarm. RES-Q ROVER cross-checks CO2 (ambient baseline) and Audio (zero vitals) -> Deep scan safely rejects the false alarm.',
    primaryZoneId: 'B2',
    expectedOutcome: 'Deep scan drops probability to 26% -> Marked as FALSE ALARM (Cleared).',
    setupGrid: () => {
      const grid = createEarthquakeGrid();
      // Emphasize false alarm zone at B2
      grid[1][1].estimatedProbability = 38;
      return grid;
    },
  },
  {
    id: 'SCENARIO_3_FLOOD_STRANDED',
    title: 'Flood: Submerged Rooftop Rescue',
    disasterMode: 'FLOOD',
    badge: 'Flood Depth Navigation',
    summary:
      'Floodwaters submerge surrounding terrain. Deep water channel (>2m depth) is impassable. Rover utilizes bathymetric sonar to navigate safe wading corridor (<0.8m) to reach stranded victims on warehouse roof at B5.',
    primaryZoneId: 'B5',
    expectedOutcome: 'Safe path navigation avoiding hazardous deep channel -> Survivor candidate alert.',
    setupGrid: () => {
      const grid = createFloodGrid();
      return grid;
    },
  },
  {
    id: 'SCENARIO_4_ADAPTIVE_VS_SEQUENTIAL',
    title: 'Adaptive Search Intelligence Demonstration',
    disasterMode: 'EARTHQUAKE',
    badge: 'Adaptive vs Raster',
    summary:
      'Compares AI adaptive prioritization against raster scanning (A1 -> A2 -> A3). Rover bypasses cold empty zones and directly navigates to high-utility sectors (C3 and E5), reducing time to first survivor by over 60%.',
    primaryZoneId: 'C3',
    expectedOutcome: 'Direct jump to high-probability sectors; demonstrably superior search efficiency.',
    setupGrid: () => {
      const grid = createEarthquakeGrid();
      return grid;
    },
  },
  {
    id: 'SCENARIO_5_UNRESOLVED_REVISIT',
    title: 'Unresolved Zone Memory & Revisit',
    disasterMode: 'EARTHQUAKE',
    badge: 'Revisit Queue',
    summary:
      'Perimeter acoustic interference at D2 generates borderline 52% probability (inconclusive). Rover marks D2 as UNRESOLVED and adds it to the Revisit Queue. After scanning immediate surroundings, it returns for a second multi-angle scan and elevates probability to 90%.',
    primaryZoneId: 'D2',
    expectedOutcome: 'Zone queued as UNRESOLVED ZONE -> Reassessed from second vantage -> Identified as high-confidence candidate.',
    setupGrid: () => {
      const grid = createEarthquakeGrid();
      // Configure D2 as inconclusive initial state
      grid[1][3].hasSurvivor = true;
      grid[1][3].survivorDetails = {
        id: 'SURV-03',
        description: 'Child trapped in deep furniture cavity; faint vocal echo',
        buriedUnderRubble: true,
        onSubmergedRooftop: false,
        condition: 'WEAK_VITAL',
      };
      // Make initial reading faint so it triggers UNRESOLVED state (40-69%)
      grid[1][3].estimatedProbability = 52;
      grid[1][3].searchStatus = 'UNSEARCHED';
      return grid;
    },
  },
];
