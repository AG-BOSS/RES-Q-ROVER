# RES-Q ROVER

> **AI-powered adaptive multi-hazard search-and-rescue rover simulation for earthquake and flood scenarios.**

---

## 1. Problem Statement

Conventional disaster search-and-rescue operations face critical bottlenecks. Following catastrophic events such as structural collapses or flash floods, first responders must navigate vast, debris-choked, or submerged zones under intense time pressure. Manually checking every sector sequentially is slow, physically exhausting, and often dangerous due to structural instability, toxic gases, or rising floodwaters. Without real-time intelligent triage, rescue teams risk wasting precious golden-hour resources inspecting empty areas while urgent survivor locations remain undiscovered.

---

## 2. Proposed Solution

**RES-Q ROVER** introduces an autonomous search-and-rescue reconnaissance workflow designed to maximize search efficiency and accelerate decision-making for rescue operators:

```mermaid
graph LR
    Sense[Sense] --> Estimate[Estimate]
    Estimate --> Prioritize[Prioritize]
    Prioritize --> Navigate[Navigate]
    Navigate --> DeepScan[Deep Scan]
    DeepScan --> Map[Map]
    Map --> Reassess[Reassess]
    Reassess --> Alert[Alert]
```

1. **Sense**: Ingests multi-spectral environmental telemetry (thermal signatures, acoustic signals, spatial depth, atmospheric gas, and visual feeds).
2. **Estimate**: Computes explainable survivor confidence and environmental hazard scores.
3. **Prioritize**: Dynamically ranks unvisited sectors using multi-factor utility scoring.
4. **Navigate**: Executes obstacle-aware kinematic path planning avoiding high-hazard sectors.
5. **Deep Scan**: Dwells at high-interest sectors for multi-spectral re-assessment and false-positive filtering.
6. **Map**: Updates the real-time operational grid map with multi-layer overlays.
7. **Reassess**: Updates confidence bounds, flags anomalies, and distinguishes survivor candidates from false positives.
8. **Alert**: Broadcasts prioritized incident alerts and logs critical mission events for human rescue teams.

---

## 3. Key Innovations

Rather than relying on individual sensors—which are standard industrial instruments and not in themselves novel—RES-Q ROVER's novelty lies in its **integrated rescue intelligence architecture**:

- **Multi-Sensor Evidence Fusion**: Corroborates disparate sensor modalities into a cohesive evidence framework rather than relying on any single vulnerable sensor.
- **AI-Estimated Survivor Probability**: Derives probabilistic survivor likelihoods through calibrated sensor weighting.
- **Adaptive Search Prioritization**: Replaces rigid grid-sweeps with autonomous heuristic prioritization balancing expected evidence, distance, exploration gain, and hazard avoidance.
- **Deep Scan Dwell Protocol**: Eliminates single-glance false positives through multi-pass sensor resampling.
- **Unresolved Zone Identification**: Explicitly tags ambiguous or contradictory sensor anomalies as unresolved zones for specialized human rescue investigation.
- **Survivor Intelligence Map**: Real-time tactical heatmaps displaying survivor evidence gradients and classified candidates.
- **Dynamic Hazard Mapping**: Identifies structural rubble, gas leaks, and impassable deep water in real time.
- **Dual Multi-Hazard Operation**: Seamlessly switches between earthquake structural collapse and flood disaster environments.

---

## 4. Simulated Sensor Evidence

RES-Q ROVER ingests five simulated sensor modalities within each grid sector:

| Sensor Modality | Primary Function | Simulated Parameter |
| :--- | :--- | :--- |
| **Thermal Sensor** | Detects radiated body heat signatures against background ambient temperature. | Heat anomaly delta (°C above ambient) |
| **Acoustic Sensor** | Listens for distress vocalizations, tapping, or repetitive movement under debris. | Decibel volume (dB) and frequency pattern |
| **Spatial / LiDAR** | Maps void spaces, traversability corridors, structural collapse, and water levels. | Point-cloud depth variance and obstacle clearance |
| **CO₂ Gas Sensor** | Measures localized atmospheric carbon dioxide variations. | Atmospheric CO₂ delta (ppm above baseline) |
| **Optical Camera** | Provides surface visual feed, survivor motion verification, and debris inspection. | Visual silhouette and surface motion detection |

> [!NOTE]
> **Auxiliary Sensor Clarification**:
> Atmospheric **CO₂ delta is auxiliary supporting evidence and is NOT proof of human presence**. In disaster environments, elevated CO₂ can originate from decomposing matter, combustion, or trapped pockets of sewer gas. It is only considered in concordance with thermal, acoustic, and visual confirmation.

---

## 5. AI Survivor Assessment

The simulation evaluates survivor likelihood by fusing corroborating sensor evidence into an **AI-estimated survivor probability**:

- **Evidence Concurrence**: Higher probabilities require cross-modal agreement (e.g., thermal signature aligned with acoustic distress and elevated CO₂).
- **Hazard Penalization**: Hostile conditions (combustible gas, submerged deep water) trigger caution multipliers to prevent rover entrapment.

> [!CAUTION]
> **Operational Boundary**:
> The calculated probability is a **simulated proof-of-concept and is not medically validated or real survivor confirmation**. It serves solely as an algorithmic demonstration of decision-support telemetry for triage planning.

---

## 6. Adaptive Search Prioritization

RES-Q ROVER does not scan sectors in a naive sequential serpentine pattern. Instead, an adaptive utility function evaluates all reachable sectors after every movement:

$$\text{Priority Score} = w_e \cdot E_{\text{expected}} + w_s \cdot S_{\text{strength}} + w_x \cdot B_{\text{explore}} - w_h \cdot H_{\text{hazard}} - w_d \cdot D_{\text{distance}}$$

Where:
- $E_{\text{expected}}$: Expected survivor evidence likelihood.
- $S_{\text{strength}}$: Prioritized strength of detected anomalies.
- $B_{\text{explore}}$: Unexplored territory coverage bonus.
- $H_{\text{hazard}}$: Penalty for entering high-risk rubble or gas zones.
- $D_{\text{distance}}$: Kinematic travel distance and energy cost.

> [!IMPORTANT]
> **Environment Model Context**:
> Unvisited-zone values originate from the simulation's deterministic environment model (prior reconnaissance intelligence) and are **not presented as real sensor readings before the rover physically reaches the zone**. Real sensor acquisition occurs only when the rover arrives within the sector.

---

## 7. Deep Scan Protocol

When first-pass reconnaissance detects sufficiently strong evidence (probability ≥ 70% OR evidence strength ≥ 65%), the rover automatically initiates **DEEP SCAN**:

1. **Autonomous Dwell**: The rover halts kinematics and dwells within the sector.
2. **Multi-Spectral Resampling**: Second-pass sensor dwell samples acoustic reverberation, thermal stability, and optical void clearance.
3. **Probability Reassessment**:
   - **Signal Corroboration**: If multi-modal evidence remains stable or increases, the probability rises, upgrading the zone to a **`HIGH-CONFIDENCE SURVIVOR CANDIDATE`**.
   - **Signal Dissipation (Decoy / Artifact)**: If the anomaly dissipates (e.g., cooling generator motor, acoustic echo), the probability drops. The sector is categorized as an **`UNRESOLVED ZONE`**.
4. **Actionable Triage**: Prevents wasted rescue deployment on false alarms while ensuring ambiguous zones are preserved for human inspection.

---

## 8. Multi-Hazard Operational Modes

### Earthquake Mode
- **Scenario**: Urban structural collapse with concrete rubble, trapped voids, and gas pipeline breaches.
- **Environmental Dynamics**:
  - **Blocked Sectors**: Impassable structural rubble barriers (e.g., `B4`).
  - **Hazardous Zones**: Toxic gas concentrations and unstable debris (e.g., `F4`).
  - **Reconnaissance Goal**: Locate hidden survivor candidates buried within structural voids while circumventing collapse zones.

### Flood Mode
- **Scenario**: Severe inundation and flash flooding with submerged infrastructure and stranded victims.
- **Environmental Dynamics**:
  - **Inaccessible Channels**: 5 deep-water flood channels (`A3`, `B3`, `D4`, `E5`, `F5`) marked as impassable barriers (hazard score 88), with a shallow wading ford at `C4` as the safe crossing.
  - **Passable Shallows**: Shallow water sectors, including the `C4` ford, are navigable; the rover routes sector-by-sector around deep water.
  - **Reconnaissance Goal**: Identify survivors stranded on elevated rooftops or dry zones (e.g., `B5`) while routing safely through navigable waterways.

---

## 9. Tactical Command Center Architecture

The command center delivers a unified dark-mode tactical interface built for incident commanders:

1. **Top Header**: Disaster mode switcher (`EARTHQUAKE` / `FLOOD`), simulation clock, mission controls (`START`, `PAUSE`, `STEP`, `RESET`), and speed controls (`0.5x`, `1x`, `2x`, `4x`).
2. **Tactical Grid Map**: Interactive canvas rendering sector grids, hazard overlays, survivor heatmaps, rover kinematic heading, breadcrumb trail, and Deep Scan radar sweeps.
3. **Rover Status Card**: Real-time coordinates, orientation angle, speed, operational state pill (`IDLE`, `SEARCHING`, `DEEP_SCAN`, `PAUSED`, `COMPLETE`), and battery/odometer telemetry.
4. **Sensor Telemetry Panel**: Live meters displaying Thermal (°C), Acoustic (dB), LiDAR Clearance (m), and CO₂ Level (ppm).
5. **Survivor Assessment Card**: Multi-channel evidence breakdown, confidence bars, and status classifications.
6. **Next Search Decision Card**: AI reasoning breakdown displaying the actively targeted zone, priority score, and factor weightings.
7. **Incident Alerts Panel**: Prioritized real-time alerts categorized by severity (Survivor Candidates, Unresolved Anomalies, High Hazards).
8. **Rescue Priority Panel**: Triage list grouping surveyed sectors into High Priority, Unresolved, and Cleared zones.
9. **Mission Timeline & Event Log**: Monotonically sorted event stream tracking mission milestones (`T+XXs`).
10. **Mission Summary Card**: High-level operational metrics (distance travelled, coverage percentage, deep scans executed, candidate count, unresolved count).

---

## 10. Technology Stack

RES-Q ROVER is engineered cleanly with modern frontend web standards:

- **Core Framework**: [React 19](https://react.dev/) (`react`, `react-dom`)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict type-checking across simulation models and UI)
- **Build Tooling**: [Vite 8](https://vite.dev/) (Instant HMR, production bundling)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with PostCSS & Autoprefixer
- **Tactical Icons**: [Lucide React](https://lucide.dev/)
- **Utility Libraries**: `clsx`, `tailwind-merge`
- **Visual Feedback**: `canvas-confetti`
- **Tactical Canvas**: Pure HTML5 Canvas API (High-DPI 60 FPS hardware-accelerated grid rendering)

---

## 11. Deterministic Demonstration Walkthrough

RES-Q ROVER features repeatable, deterministic demonstration flows:

### Earthquake Demonstration
1. **Origin Parked**: Rover initialized at `A1 (0, 0)` with all metrics at zero.
2. **Targeting C3**: AI Search Decision immediately selects **Zone C3** (`Priority: 75/100`).
3. **Arrival & Initial Assessment**: Reaches `C3` at Tick 57 (T+2.8s at 1x). Initial probability evaluates to **74%** with high evidence.
4. **Deep Scan Execution**: Rover dwells in `DEEP_SCAN` state.
5. **Candidate Identification**: Resampling corroborates biometrics, elevating probability to **83%** classified as **`HIGH-CONFIDENCE SURVIVOR CANDIDATE`**.
6. **Alerts & Timeline**: Incident alert broadcasts `Survivor Candidate: Zone C3 (83%)`; timeline logs detection.
7. **B2 Anomaly Handling**: Rover naturally advances to sector `B2`. Initial probability evaluates to **64%**. Deep Scan dwell detects dissipating heat without acoustic support; probability drops to **43%** (`UNRESOLVED ZONE`). Sector is tagged as an **`UNRESOLVED ZONE`** with alert and map badge.

### Flood Demonstration
1. **Mode Switch**: Switching to **FLOOD** activates 5 deep-water barriers (`A3`, `B3`, `D4`, `E5`, `F5`) with a shallow ford at `C4`.
2. **Adaptive Rerouting**: System routes around flooded channels via the `C4` ford and targets rooftop survivor sector **`B5`**.
3. **Deep Scan at B5**: Initial probability of 73% increases during dwell to **83%**, identifying a **`HIGH-CONFIDENCE SURVIVOR CANDIDATE`**.

*(All values represent simulated scenario parameters for proof-of-concept demonstration).*

---

## 12. Limitations

- **Simulated Telemetry**: All sensor streams and environmental readings are generated by the simulation engine; they do not represent real-world physical measurements.
- **Simulated Environment**: Structural collapse, water levels, and hazard distributions are grid-based synthetic approximations.
- **No Medical Validation**: Probability outputs are proof-of-concept algorithmic heuristics, not medically validated biometric determinations.
- **Digital Prototype**: This project is a software-based tactical command center simulation; no physical rover hardware or robotics platform is claimed in this prototype.

---

## 13. Future Scope

1. **Physical Rover Hardware Integration**: Deploying the control software onto physical all-terrain tracked or wheeled UGV platforms.
2. **Real Sensor Payloads**: Integrating FLIR radiometric thermal cameras, directional acoustic microphone arrays, NDIR CO₂ sensors, and solid-state LiDAR pucks.
3. **Edge Compute Platforms**: Running onboard SLAM, sensor fusion, and navigation models on edge devices (e.g., NVIDIA Jetson Orin, Raspberry Pi 5).
4. **Multi-Rover Swarm Coordination**: Coordinating multi-agent search partitions with decentralized mesh communications.
5. **Disaster Communication Relay**: Utilizing rovers as localized LoRa or Wi-Fi mesh relays for human search teams in subterranean environments.
6. **Expanded Disaster Scenarios**: Incorporating wildland fire perimeter tracking, industrial chemical spills, and subterranean mine collapse modes.
7. **Advanced AI Models**: Implementing deep reinforcement learning for 3D volumetric path planning and multimodal foundation models for audio-visual survivor verification.

---

## 14. Terminology Compliance & Disclaimer

This project strictly adheres to standardized humanitarian robotics triage terminology:
- **`SURVIVOR CANDIDATE`**
- **`HIGH-CONFIDENCE SURVIVOR CANDIDATE`**
- **`HIGH-PROBABILITY ZONE`**
- **`UNRESOLVED ZONE`**
- **`HIGH HAZARD`**
- **`DEEP SCAN`**
Autonomous robotic systems cannot medically certify life without human responder intervention; all detections are formally treated as survivor candidates.

> [!CAUTION]
> **Simulated AI proof-of-concept — not real survivor confirmation.**

---

## 15. Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm`

### Installation & Launch
```bash
# Clone repository and navigate to root directory
cd "RES-Q ROVER"

# Install dependencies
npm install

# Start local development server
npm run dev

# Run automated verification suite
npx tsx scripts/verifyPhase4C.ts

# Production build validation
npm run build
```
