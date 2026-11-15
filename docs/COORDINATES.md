# SNOWBOARD LAB — Coordinate System Specification

All engine calculations use **meters (m)** and **radians (rad)** internally, while UI controls and store state expose **degrees (deg)** and **percentages (0–100%)**. All coordinate frames are **right-handed** with **+Y up** to align cleanly with Three.js.

---

## 1. Reference Frames

| Frame | Origin | Axes |
|---|---|---|
| **World (W)** | Slope reference origin | `+Y_W` vertical up (gravity = `-Y_W`), `+Z_W` horizontal downhill, `+X_W` horizontal across-slope |
| **Slope (S)** | Snow surface origin | `W` rotated by `+α` about `+X_W` (default `α = 12°`). `+Z_S` fall line (downhill in-plane), `+Y_S` snow surface normal, `+X_S` across-slope |
| **Board / Rider (B)** | Board base center | **`+Z_B` toe-edge direction (rider always faces `+Z_B`)**, `+Y_B` board base normal, **`+X_B` rider's left** |

---

## 2. Regular vs. Goofy Stance

Instead of mirroring geometry (which reverses coordinate handedness), stance is parameterized by a stance sign `s`:

- **Regular (`s = +1`)**: Left foot is front foot. Nose is at `+X_B`, tail at `-X_B`. Front binding at `x = +w/2`, rear at `x = -w/2`.
- **Goofy (`s = -1`)**: Right foot is front foot. Nose is at `-X_B`, tail at `+X_B`. Front binding at `x = -w/2`, rear at `x = +w/2`.

Because `+Z_B` is always the toe edge and `-Z_B` is always the heel edge, toe/heel edge conventions are identical for both stances.

---

## 3. Board Orientation & Euler Convention

Board orientation relative to the **Slope frame (S)** uses intrinsic Euler order **`'YZX'`**:

1. **Yaw (`ψ`) about `+Y_S`**: Heading on the slope.
   - `ψ = 0°` → Rider faces downhill (`+Z_S`).
   - `ψ = 180°` → Rider faces uphill (`-Z_S`).
   - UI Heading `φ_h` ("nose rotated toward downhill (+)"):
     $$\psi = \psi_{\text{base}} - s \cdot f \cdot \phi_h$$
     where `f = +1` (facing downhill, `ψ_base = 0`) or `f = -1` (facing uphill, `ψ_base = π`).
2. **Pitch (`θ`) about `+Z'`**: Nose/tail inclination relative to the snow surface (`0°` when resting flat on snow).
3. **Roll (`φ`) about `+X''`** (board's longitudinal axis): Edge inclination.
   - `φ > 0`: Toe edge (`+Z_B`) tilted **down** into snow.
   - `φ < 0`: Heel edge (`-Z_B`) tilted **down** into snow.
   - `φ = 0`: Flat base.

---

## 4. Edge Angle vs. Board Rotation

**Edge angle is not synonymous with arbitrary board rotation:**
- `edgeAngle` (`0°–45°`) is the unsigned angle between the snowboard's lateral axis (`Z_B`) and the snow surface plane (`X_S–Z_S`), with `edgeType` (`flat | heel | toe`) specifying which edge contacts the snow.
- When `pitch = 0`, `edgeAngle = |roll|`. When `pitch ≠ 0`, the true snow-plane edge angle is computed from the tilted board lateral vector's angle to the snow plane.
- **World-frame roll and pitch** (measured relative to horizontal World axes) also differ from slope-relative edge angle because the slope itself is tilted by `α = 12°`. Both slope-relative edge angle and world-frame pitch/roll are reported distinctly.
