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

- **Homepage (`/`):** Project introduction, technical kinematic schematic, 6-module overview (Basic Stance, Heel Edge Control, Toe Edge Control, Heel-side Falling Leaf, Toe-side Falling Leaf, and Basic Turns labeled as a future release), beginner learning roadmap, and `localStorage`-backed progress summary.
- **Interactive Simulator (`/#/simulator`):**
  - Synchronized **Front View**, **Side View**, **Top View**, and **Three-View Comparison** sharing one Zustand simulation state inside a single WebGL `<Canvas>` with Drei `<View>` portals.
  - Procedural 3D snowboard (nose/tail markers, bindings, boots, edge engagement highlights, snow-plane support footprint) and articulated human mannequin (`HumanModel`) with 2-bone leg IK and Winter (2009) segment-weighted COM.
  - Projected SVG overlays (`COMOverlay`, `PressureOverlay`, `EdgeAngleIndicator`) displaying COM marker, vertical plumb-line projection, joint rings, front/rear foot pressure percentages, and snow-plane edge angle.
  - Interactive sliders for Edge Angle (`0–45°`), Front Foot Pressure (`0–100%`, Rear auto `100 - front`), Knee Flexion, Hip Fore/Aft, Hip Heel/Toe, Auto-Balance toggle, Torso Inclination, Snowboard Heading, Stance (`Regular`/`Goofy`), Facing (`Downhill`/`Uphill`), presets, and Reset.
- **Learning Lessons (`/#/lessons`):**
  - 5 structured lessons (`basic-stance`, `heel-edge`, `toe-edge`, `heel-falling-leaf`, `toe-falling-leaf`), including the 5-step looping **Heel-side Falling Leaf** demonstration.
  - Integrated rider-centered zig-zag slope trajectory in Top View for Falling Leaf lessons, alongside deterministic keyframe timeline controls (`Play/Pause`, `Restart`, `0.25x` / `0.5x` / `1x` slow motion, Step Forward/Backward, scrubbing, step chips, and persistent practice checklists).
- **Motion Comparison (`/#/comparison`):**
  - 6 beginner posture comparison cases with synchronized Side-by-Side, Switch Correct/Incorrect, and Ghost Overlay modes, COM & joint comparison table, and coaching corrections.
- **Practice Lab (`/#/practice`):**
  - Experimental controls, 6 illustrative presets, reset, and qualitative posture feedback.

## Known Limitations

- Kinematic and trajectory models are intentionally simplified educational approximations; snow-contact forces, friction, carve radius, and dynamic momentum are not simulated.
- **Basic Turns** (Module 6 on the homepage roadmap) is displayed as a planned future-release module.
- Automated Playwright tests inside this VM run WebGL via SwiftShader software rendering; frame timing on physical GPU devices may differ.
