import * as THREE from 'three'

/**
 * SNOWBOARD LAB — Coordinate System & Core Types
 *
 * Units:
 *   - Engine math: meters (m) and radians (rad)
 *   - UI / Store state: degrees (deg) and percentages (0–100)
 *
 * Frames (right-handed, +Y up):
 *   1. World (W):
 *      - Origin at slope center reference point.
 *      - +Y_W: vertical up (gravity points along -Y_W).
 *      - +Z_W: horizontal downhill direction.
 *      - +X_W: horizontal across-slope (left when looking downhill).
 *
 *   2. Slope (S):
 *      - World rotated about +X_W by +slopeAngle (default 12 deg, illustrative).
 *      - +Z_S: fall line (downhill along the snow surface).
 *      - +Y_S: snow surface normal (out of snow).
 *      - +X_S: across-slope in the snow plane.
 *
 *   3. Board / Rider (B):
 *      - Origin at snowboard base center.
 *      - +Z_B: toe-edge direction (rider always faces +Z_B).
 *      - +Y_B: perpendicular up from board base.
 *      - +X_B: rider's left (+Y_B x +Z_B = +X_B).
 *
 * Stance Sign `s`:
 *   - 'regular' (left foot forward): s = +1 -> nose at +X_B, tail at -X_B
 *   - 'goofy'   (right foot forward): s = -1 -> nose at -X_B, tail at +X_B
 *   Toe/heel (+Z_B / -Z_B) conventions are stance-independent.
 *
 * Board Orientation Relative to Slope (S):
 *   - Intrinsic Euler order 'YZX': R = R_y(yaw) * R_z(pitch) * R_x(roll)
 *   - Yaw (psi) about +Y_S: 0 = facing downhill (+Z_S), pi = facing uphill (-Z_S).
 *   - Pitch (theta) about +Z': nose-up rotation (signed by stance).
 *   - Roll (phi) about +X'': +roll rotates +Y_B toward +Z_B (toe edge down).
 */

export type Stance = 'regular' | 'goofy'
export type RiderFacing = 'downhill' | 'uphill'
export type EdgeType = 'flat' | 'heel' | 'toe'
export type CameraViewMode = 'front' | 'side' | 'top' | 'three'
export type SingleCameraView = 'front' | 'side' | 'top'

export interface Vec3 {
  x: number
  y: number
  z: number
}

/**
 * Centralized state interface aligned with specification Section 6.
 */
export interface SnowboardState {
  stance: Stance
  edgeType: EdgeType
  edgeAngle: number

  frontFootPressure: number
  rearFootPressure: number

  centerOfMass: Vec3

  joints: {
    hipFlexion: number
    torsoLean: number
    torsoYaw: number
    frontKneeFlexion: number
    rearKneeFlexion: number
    frontAnkleFlexion: number
    rearAnkleFlexion: number
  }

  board: {
    roll: number
    pitch: number
    yaw: number
  }

  movementDirection: number
}

/**
 * User-controlled simulation input parameters.
 * All angles in degrees; pressure in 0..100%; normalized offsets in -1..+1 or 0..1.
 */
export interface SimulationInputs {
  stance: Stance
  facing: RiderFacing
  edgeType: EdgeType
  /** Unsigned edge angle in degrees: 0..45 */
  edgeAngle: number
  /** Front foot pressure percentage: 0..100 (rear = 100 - front) */
  frontFootPressure: number
  /** Hip fore/aft shift toward nose (+1) or tail (-1) */
  hipForeAft: number
  /** Hip lateral shift toward toe (+1) or heel (-1) */
  hipToeHeel: number
  /** Auto-balance hips toward the engaged edge proportional to edgeAngle */
  autoBalance: boolean
  /** Target knee flexion: 0 (nearly straight) .. 1 (deep athletic crouch) */
  kneeFlexion: number
  /** Torso inclination toward toe (+) / heel (-), in degrees (-25..+35) */
  torsoLean: number
  /** Upper-body yaw rotation toward nose (+) / tail (-), in degrees (-45..+45, default 0) */
  torsoYaw?: number
  /** Snowboard heading in degrees (-75..+75): positive rotates nose toward downhill */
  heading: number
  /**
   * Optional continuous stance-independent course heading in degrees.
   * 0 = facing downhill across-slope, +90 = nose straight down fall line, +180 = facing uphill across-slope.
   * When provided, overrides (facing, heading) for smooth multi-turn yaw across the fall line.
   */
  courseHeadingDeg?: number
  /** Board nose-up pitch relative to slope in degrees (-15..+15, default 0) */
  pitch: number
}

export const DEFAULT_SLOPE_ANGLE_DEG = 12
export const DEFAULT_STANCE_WIDTH_M = 0.52
export const BOARD_LENGTH_M = 1.56
export const BOARD_WIDTH_M = 0.256

export const DEG_TO_RAD = Math.PI / 180
export const RAD_TO_DEG = 180 / Math.PI

export function degToRad(deg: number): number {
  return deg * DEG_TO_RAD
}

export function radToDeg(rad: number): number {
  return rad * RAD_TO_DEG
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** +1 for regular (left foot forward, nose at +X_B), -1 for goofy (right foot forward, nose at -X_B). */
export function getStanceSign(stance: Stance): 1 | -1 {
  return stance === 'regular' ? 1 : -1
}

/** +1 when rider faces downhill (+Z_S), -1 when rider faces uphill (-Z_S). */
export function getFacingSign(facing: RiderFacing): 1 | -1 {
  return facing === 'downhill' ? 1 : -1
}

/**
 * Convert UI heading (deg, positive = nose pointed toward downhill) to
 * board yaw angle around +Y_S (rad).
 *
 * Derivation:
 *   R_y(psi) maps +X_B to (cos(psi), 0, -sin(psi)) in Slope frame.
 *   Nose is at s * (+X_B), so nose Z_S = -s * sin(psi).
 *   For baseYaw = 0 (facing downhill, f=+1) or pi (facing uphill, f=-1):
 *   psi = baseYaw - s * f * headingRad gives nose Z_S = +sin(headingRad).
 */
export function headingDegToBoardYawRad(
  headingDeg: number,
  stance: Stance,
  facing: RiderFacing
): number {
  const s = getStanceSign(stance)
  const f = getFacingSign(facing)
  const baseYaw = facing === 'downhill' ? 0 : Math.PI
  return baseYaw - s * f * degToRad(headingDeg)
}

/** Inverse of headingDegToBoardYawRad, returning heading in degrees in (-180, 180]. */
export function boardYawRadToHeadingDeg(
  yawRad: number,
  stance: Stance,
  facing: RiderFacing
): number {
  const s = getStanceSign(stance)
  const f = getFacingSign(facing)
  const baseYaw = facing === 'downhill' ? 0 : Math.PI
  let rawDeg = radToDeg((baseYaw - yawRad) / (s * f))
  rawDeg = ((((rawDeg + 180) % 360) + 360) % 360) - 180
  return rawDeg
}

/**
 * Convert continuous stance-independent course heading (deg) to board yaw around +Y_S (rad).
 * 0 deg = facing downhill across-slope, +90 deg = nose down fall line, +180 deg = facing uphill across-slope.
 */
export function courseHeadingDegToBoardYawRad(courseHeadingDeg: number, stance: Stance): number {
  return -getStanceSign(stance) * degToRad(courseHeadingDeg)
}

/**
 * Convert legacy (facing, heading) into equivalent continuous courseHeadingDeg.
 */
export function facingHeadingToCourseHeadingDeg(
  facing: RiderFacing,
  headingDeg: number
): number {
  return facing === 'downhill' ? headingDeg : 180 - headingDeg
}

/** Derive RiderFacing from board yaw angle (cos(yaw) >= 0 means rider faces downhill). */
export function deriveFacingFromYawRad(yawRad: number): RiderFacing {
  return Math.cos(yawRad) >= 0 ? 'downhill' : 'uphill'
}

/** Quaternion rotating Slope frame (S) into World frame (W): R_x(+slopeAngle). */
export function getSlopeToWorldQuaternion(slopeAngleDeg = DEFAULT_SLOPE_ANGLE_DEG): THREE.Quaternion {
  return new THREE.Quaternion().setFromEuler(
    new THREE.Euler(degToRad(slopeAngleDeg), 0, 0, 'XYZ')
  )
}

/**
 * Board orientation quaternion in Slope frame (S), using intrinsic 'YZX' order:
 * R = R_y(yaw) * R_z(pitchZ) * R_x(rollX)
 */
export function getBoardSlopeQuaternion(
  yawRad: number,
  pitchNoseUpDeg: number,
  rollDeg: number,
  stance: Stance
): THREE.Quaternion {
  const s = getStanceSign(stance)
  const pitchZRad = s * degToRad(pitchNoseUpDeg)
  const rollXRad = degToRad(rollDeg)
  return new THREE.Quaternion().setFromEuler(
    new THREE.Euler(rollXRad, yawRad, pitchZRad, 'YZX')
  )
}

/**
 * Board yaw-only quaternion in Slope frame (S) — used by Front/Side cameras
 * so edge roll remains visible as board tilt.
 */
export function getBoardYawSlopeQuaternion(yawRad: number): THREE.Quaternion {
  return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawRad)
}

/** Front/rear binding X coordinates in Board frame (B). */
export function getBindingXPositions(
  stance: Stance,
  stanceWidthM = DEFAULT_STANCE_WIDTH_M
): { frontX: number; rearX: number } {
  const s = getStanceSign(stance)
  const half = stanceWidthM / 2
  return {
    frontX: s * half,
    rearX: -s * half,
  }
}

/** Convert a point from Board frame (B) to Slope frame (S). */
export function boardPointToSlope(
  pointB: Vec3,
  boardSlopeQuat: THREE.Quaternion,
  boardCenterInSlope: Vec3 = { x: 0, y: 0, z: 0 }
): Vec3 {
  const v = new THREE.Vector3(pointB.x, pointB.y, pointB.z)
    .applyQuaternion(boardSlopeQuat)
    .add(new THREE.Vector3(boardCenterInSlope.x, boardCenterInSlope.y, boardCenterInSlope.z))
  return { x: v.x, y: v.y, z: v.z }
}

/** Convert a point from Slope frame (S) to World frame (W). */
export function slopePointToWorld(
  pointS: Vec3,
  slopeAngleDeg = DEFAULT_SLOPE_ANGLE_DEG
): Vec3 {
  const q = getSlopeToWorldQuaternion(slopeAngleDeg)
  const v = new THREE.Vector3(pointS.x, pointS.y, pointS.z).applyQuaternion(q)
  return { x: v.x, y: v.y, z: v.z }
}
