# SNOWBOARD LAB — Simplified Kinematic Model Documentation

> **Important Philosophy:** SNOWBOARD LAB is an **educational kinematic simulator**, not a snow physics engine. All numbers, trajectories, and engagement indicators illustrate qualitative cause-and-effect relationships for beginner coaching.

---

## 1. Posture & 2-Bone Leg IK (`posture-model.ts`)

- Rider height is modeled at an illustrative `1.75 m` using anthropometric segment ratios (Winter, 2009).
- Feet are positioned in the bindings at `±0.26 m` along the board's longitudinal axis (`+15°` front, `-6°` rear duck angles).
- **Knee Flexion** (`0–1`) lowers the pelvis target vertically; **Hip Fore/Aft** and **Hip Toe/Heel** shift the pelvis horizontally.
- **Torso Inclination** (`-25°..+35°`) tilts the trunk toward heel or toe edge, while **Torso Rotation (`torsoYaw`, `-45°..+45°`)** rotates shoulders, arms, and head/goggles around the trunk axis toward the nose (`+`) or tail (`-`) to illustrate vision lead and counter-rotation.
- **Auto-Balance**: When enabled, shifting onto an edge automatically adds a small hip counter-shift toward the engaged edge proportional to `edgeAngle`.
- An analytic 2-bone inverse kinematics (IK) solver computes exact 3D knee positions while preserving thigh (`0.43 m`) and shank (`0.43 m`) lengths. Actual anatomical knee and ankle flexion angles are **outputs** derived from the solved geometry.

---

## 2. Segment-Weighted Center of Mass (`posture-model.ts`)

Center of mass (COM) is computed from the 3D pose using Winter (2009) segment mass fractions:

| Segment | Mass Fraction |
|---|---|
| Head & Neck | `8.1%` |
| Trunk | `49.7%` |
| Thighs (2 × 10.0%) | `20.0%` |
| Shanks (2 × 4.65%) | `9.3%` |
| Feet (2 × 1.45%) | `2.9%` |
| Upper Arms (2 × 2.8%) | `5.6%` |
| Forearms & Hands (2 × 2.2%) | `4.4%` |
| **Total** | **`100.0%`** |

Because COM is calculated strictly from body segment positions, it moves only when posture or board orientation changes. Its projection onto the snow plane (`y_S = 0`) is compared against the snowboard's support zone.

---

## 3. Foot Pressure Distribution (`pressure-model.ts`)

- `frontFootPressure` (`0–100%`) and `rearFootPressure = 100 - frontFootPressure` always total `100%`.
- Pressure is an **explicit instructional variable** visualized on a blue (low) → orange (high) ramp.
- **No snow-contact forces are calculated**, and pressure is deliberately decoupled from COM and edge angle so learners can inspect them independently (a gentle hint appears if pressure and hip fore/aft strongly contradict).

---

## 4. Edge Engagement & Qualitative Movement (`edge-model.ts`, `motion-engine.ts`)

- Increasing `edgeAngle` (`0–45°`) visually increases edge tilt and edge engagement (`0` flat → `1` strong hold near `28°+`).
- Engaging the **downhill edge** (toe edge when facing downhill, or heel edge when facing uphill) triggers an educational edge-catch warning (`downhill-edge` code, localized via i18n). When the board points within `±15°` of the fall line (`isFallLineTransition`), downhill-edge warnings are suppressed to model valid flat-base edge transitions.
- **Qualitative Trajectory & Continuous Turns**:
  - Down-slope sideslip speed decreases as edge engagement increases.
  - Forward/traverse velocity along the board nose axis scales with `noseDirFlat.z` (the fall-line component of the nose vector, supporting smooth 360° `courseHeadingDeg` curves across the fall line for J-turn, C-turn, and S-turn).
  - Lesson timelines (`timeline.ts`) interpolate edge angles on a signed scale (`-45°..+45°`) so `Heel ↔ Toe` transitions pass smoothly through `0°` flat base.
  - Foot pressure alone does **not** dictate turn direction; in animated lessons (such as Falling Leaf and linked turns), heading, pressure, and posture cues work together.
  - In animated lessons, `integrateLessonTrajectory` integrates `velocitySlope` once per `(lesson, stance)` and `centerTrajectoryAtTime` translates points into a rider-centered slope frame per playback timestamp so Top View and the Slope Path Minimap visualize the complete zig-zag or curved turn path.
