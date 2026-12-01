# SNOWBOARD LAB

Interactive educational snowboard biomechanics & kinematics learning website.

> **Educational Model Notice:** SNOWBOARD LAB is an educational kinematic simulator designed to help beginner snowboarders understand posture, balance, center of mass (COM), pressure distribution, edge angle, and falling leaf mechanics. It is **not** a snow physics engine—values, engagement metrics, and trajectories are illustrative teaching guides.

## Tech Stack

- React 19 + TypeScript + Vite
- Three.js + React Three Fiber (`@react-three/fiber`) + Drei (`@react-three/drei`)
- Zustand + React Router (hash routing for static deployment)
- CSS Modules + design tokens + SVG overlays
- Vitest + Testing Library + `@react-three/test-renderer` + Playwright

## Getting Started

```bash
npm install
npm run dev         # Start local development server
npm run typecheck   # Run TypeScript strict type checking
npm run test        # Run Vitest unit & integration tests
npm run build       # Build static production bundle into dist/
npm run preview     # Preview static production build
npm run test:e2e    # Run Playwright desktop + mobile browser tests
```

## Documentation

- [Coordinate System & Conventions](./docs/COORDINATES.md)
- [Simplified Kinematic Model](./docs/MODEL.md)

- **Implemented Features (MVP Complete)**
  - **Bilingual UI (`EN` / `繁中`):** Instant top-bar toggle translating navigation, simulator controls, readouts, lessons, comparison cases, practice feedback, and 2D/SVG annotations, persisted in `localStorage`.
  - **Automatic 2D Kinematic Fallback:** When WebGL is unavailable or context is lost, `CameraView` automatically renders a synchronized 2D SVG kinematic fallback of the board, rider stick-figure, edge angle, pressure bars, and COM projection.

- **Homepage (`/`):** Project introduction, technical kinematic schematic, 8-module overview (5 Beginner: Basic Stance, Heel Edge Control, Toe Edge Control, Heel-side Falling Leaf, Toe-side Falling Leaf; 3 Intermediate: J-Turn, C-Turn, S-Turn), beginner-to-intermediate roadmap, and `localStorage`-backed progress summary.
- **Interactive Simulator (`/#/simulator`):**
  - Synchronized **Front View**, **Side View**, **Top View**, and **Three-View Comparison** sharing one Zustand simulation state inside a single WebGL `<Canvas>` with Drei `<View>` portals.
  - Procedural 3D snowboard (nose/tail markers, bindings, boots, edge engagement highlights, snow-plane support footprint) and articulated human mannequin (`HumanModel`) with 2-bone leg IK, `torsoYaw` upper-body rotation, and Winter (2009) segment-weighted COM.
  - Projected SVG overlays (`COMOverlay`, `PressureOverlay`, `EdgeAngleIndicator`) displaying COM marker, vertical plumb-line projection, joint rings, front/rear foot pressure percentages, snow-plane edge angle / fall-line transition badge, and non-overlapping Top View HUD layout.
  - Interactive sliders for Edge Angle (`0–45°`), Front Foot Pressure (`0–100%`, Rear auto `100 - front`), Knee Flexion, Hip Fore/Aft, Hip Heel/Toe, Auto-Balance toggle, Torso Inclination, Torso Rotation (`torsoYaw`), Snowboard Heading, Stance (`Regular`/`Goofy`), Facing (`Downhill`/`Uphill`), presets, and Reset.
- **Learning Lessons (`/#/lessons`):**
  - 8 structured lessons grouped into **Beginner** (`basic-stance`, `heel-edge`, `toe-edge`, `heel-falling-leaf`, `toe-falling-leaf`) and **Intermediate** (`j-turn`, `c-turn`, `s-turn`), with continuous fall-line crossing (`courseHeadingDeg`), signed `Heel ↔ Flat ↔ Toe` edge transitions, and `torsoYaw` vision/shoulder lead.
  - Integrated rider-centered slope trajectory in Top View plus an auto-scaled **Slope Path Minimap HUD** (`TrajectoryMinimap`) for full Falling Leaf / J / C / S-turn curves, alongside deterministic keyframe timeline controls (`Play/Pause`, `Restart`, `0.25x` / `0.5x` / `1x` slow motion, Step Forward/Backward, scrubbing, step chips, and persistent practice checklists).
- **Motion Comparison (`/#/comparison`):**
  - 9 beginner & intermediate posture comparison cases (including Counter-Rotation in Turns, Premature Edge Engagement at the Fall Line, and Lagging Hip Transfer) with synchronized Side-by-Side, Switch Correct/Incorrect, and Ghost Overlay modes, COM & joint comparison table, and coaching corrections.
- **Practice Lab (`/#/practice`):**
  - Experimental controls, 9 illustrative presets (including Fall-Line Flat Transition, Carved Toe-Side Turn, and Premature Downhill Edge Catch), reset, and qualitative posture feedback.

## Known Limitations

- Kinematic and trajectory models are intentionally simplified educational approximations; snow-contact forces, friction, carve radius, and dynamic momentum are not simulated.
- Automated Playwright tests inside this VM run WebGL via SwiftShader software rendering; frame timing on physical GPU devices may differ.
