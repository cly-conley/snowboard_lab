import * as THREE from 'three'
import {
  DEFAULT_SLOPE_ANGLE_DEG,
  DEFAULT_STANCE_WIDTH_M,
  boardPointToSlope,
  clamp,
  degToRad,
  getBindingXPositions,
  getStanceSign,
  radToDeg,
  type EdgeType,
  type Stance,
  type Vec3,
} from './coordinate-system'

/**
 * Anthropometric segment lengths for an illustrative 1.75 m rider (meters).
 * Mass fractions follow Winter (2009) biomechanical segment tables (sum = 1.000).
 */
export const RIDER_DIMENSIONS = {
  ankleHeight: 0.09,
  shankLength: 0.43,
  thighLength: 0.43,
  hipHalfWidth: 0.11,
  torsoLength: 0.50,
  neckHeadOffset: 0.24,
  headRadius: 0.095,
  shoulderHalfWidth: 0.20,
  upperArmLength: 0.28,
  forearmLength: 0.31,
} as const

export const SEGMENT_WEIGHTS = {
  head: 0.081,
  trunk: 0.497,
  upperArmEach: 0.028,
  forearmHandEach: 0.022,
  thighEach: 0.10,
  shankEach: 0.0465,
  footEach: 0.0145,
} as const

export interface PostureJoints {
  pelvis: Vec3
  frontHip: Vec3
  rearHip: Vec3
  frontKnee: Vec3
  rearKnee: Vec3
  frontAnkle: Vec3
  rearAnkle: Vec3
  shoulderCenter: Vec3
  head: Vec3
  frontShoulder: Vec3
  rearShoulder: Vec3
  frontElbow: Vec3
  rearElbow: Vec3
  frontWrist: Vec3
  rearWrist: Vec3
}

export interface PostureResult {
  /** Joint positions in Board frame (B) */
  jointsB: PostureJoints
  /** Joint positions in Slope frame (S) */
  jointsS: PostureJoints
  /** Center of mass in Board frame (B) */
  comB: Vec3
  /** Center of mass in Slope frame (S) */
  comS: Vec3
  /** Vertical projection of COM onto snow plane (y_S = 0) */
  comProjectionS: Vec3
  /** Horizontal distance (m) from COM projection to board center on snow */
  comDistanceToBoardCenterM: number
  /** Lateral offset (m) along board toe(+)/heel(-) axis in snow plane */
  comLateralOffsetM: number
  /** Fore/aft offset (m) along board nose(+)/tail(-) axis in snow plane */
  comForeAftOffsetM: number
  /** True when COM projection falls within the board support rectangle */
  isComOverSupport: boolean
  /** True if IK had to clamp hip target to leg reach */
  poseLimited: boolean
  /** Computed anatomical joint angles (deg) */
  angles: {
    hipFlexionDeg: number
    torsoLeanDeg: number
    torsoYawDeg: number
    frontKneeFlexionDeg: number
    rearKneeFlexionDeg: number
    frontAnkleFlexionDeg: number
    rearAnkleFlexionDeg: number
  }
}

function solveTwoBoneIK(
  ankle: THREE.Vector3,
  hip: THREE.Vector3,
  bendHint: THREE.Vector3,
  shankLen: number,
  thighLen: number
): { knee: THREE.Vector3; limited: boolean } {
  const diff = hip.clone().sub(ankle)
  const rawDist = diff.length()
  const maxReach = shankLen + thighLen - 0.005
  const minReach = 0.28
  const clampedDist = clamp(rawDist, minReach, maxReach)
  const limited = Math.abs(rawDist - clampedDist) > 1e-4

  const dir = rawDist > 1e-5 ? diff.clone().divideScalar(rawDist) : new THREE.Vector3(0, 1, 0)
  const cosAlpha = clamp(
    (shankLen * shankLen + clampedDist * clampedDist - thighLen * thighLen) /
      (2 * shankLen * clampedDist),
    -1,
    1
  )
  const alpha = Math.acos(cosAlpha)
  const along = shankLen * Math.cos(alpha)
  const perpDist = shankLen * Math.sin(alpha)

  // Project bendHint perpendicular to leg axis
  const perp = bendHint.clone().sub(dir.clone().multiplyScalar(bendHint.dot(dir)))
  if (perp.lengthSq() < 1e-6) {
    perp.set(0, 0, 1)
  } else {
    perp.normalize()
  }

  const knee = ankle.clone().addScaledVector(dir, along).addScaledVector(perp, perpDist)
  return { knee, limited }
}

function computeKneeFlexionDeg(
  ankle: THREE.Vector3,
  knee: THREE.Vector3,
  hip: THREE.Vector3
): number {
  const shinDir = knee.clone().sub(ankle).normalize()
  const thighDir = hip.clone().sub(knee).normalize()
  const dot = clamp(shinDir.dot(thighDir), -1, 1)
  return radToDeg(Math.acos(dot))
}

function computeAnkleFlexionDeg(ankle: THREE.Vector3, knee: THREE.Vector3): number {
  const shinDir = knee.clone().sub(ankle).normalize()
  const boardUp = new THREE.Vector3(0, 1, 0)
  const dot = clamp(shinDir.dot(boardUp), -1, 1)
  return radToDeg(Math.acos(dot))
}

function toVec3(v: THREE.Vector3): Vec3 {
  return { x: v.x, y: v.y, z: v.z }
}

/**
 * Compute full articulated rider posture and segment-weighted COM in both Board (B) and Slope (S) frames.
 */
export function computePosture(params: {
  stance: Stance
  edgeType: EdgeType
  edgeAngleDeg: number
  hipForeAft: number
  hipToeHeel: number
  autoBalance: boolean
  kneeFlexion: number
  torsoLeanDeg: number
  torsoYawDeg?: number
  boardSlopeQuat: THREE.Quaternion
  boardCenterInSlope: Vec3
  slopeAngleDeg?: number
}): PostureResult {
  const {
    stance,
    edgeType,
    edgeAngleDeg,
    hipForeAft,
    hipToeHeel,
    autoBalance,
    kneeFlexion,
    torsoLeanDeg,
    torsoYawDeg = 0,
    boardSlopeQuat,
    boardCenterInSlope,
    slopeAngleDeg = DEFAULT_SLOPE_ANGLE_DEG,
  } = params

  const s = getStanceSign(stance)
  const { frontX, rearX } = getBindingXPositions(stance, DEFAULT_STANCE_WIDTH_M)
  const D = RIDER_DIMENSIONS

  // Feet fixed in bindings (+15 deg front, -6 deg rear duck stance)
  const frontAnkleV = new THREE.Vector3(frontX, D.ankleHeight, 0)
  const rearAnkleV = new THREE.Vector3(rearX, D.ankleHeight, 0)

  // Knee bend directions point forward toward toe edge (+Z_B) splayed by binding angles
  const frontSplayRad = degToRad(15)
  const rearSplayRad = degToRad(-6)
  const frontBendHint = new THREE.Vector3(
    s * Math.sin(frontSplayRad),
    0,
    Math.cos(frontSplayRad)
  ).normalize()
  const rearBendHint = new THREE.Vector3(
    s * Math.sin(rearSplayRad),
    0,
    Math.cos(rearSplayRad)
  ).normalize()

  // Pelvis target height from knee flexion slider (0 = nearly straight, 1 = deep crouch)
  const legHeight = 0.84 - clamp(kneeFlexion, 0, 1) * 0.27
  const pelvisY = D.ankleHeight + legHeight

  // Pelvis horizontal shifts
  const pelvisX = s * clamp(hipForeAft, -1, 1) * 0.22
  const autoShiftZ = autoBalance
    ? edgeType === 'toe'
      ? 0.14 * (clamp(edgeAngleDeg, 0, 45) / 45)
      : edgeType === 'heel'
        ? -0.14 * (clamp(edgeAngleDeg, 0, 45) / 45)
        : 0
    : 0
  const pelvisZ = clamp(clamp(hipToeHeel, -1, 1) * 0.16 + autoShiftZ, -0.24, 0.24)
  const pelvisV = new THREE.Vector3(pelvisX, pelvisY, pelvisZ)

  // Hip sockets (front foot side vs rear foot side)
  const frontHipV = new THREE.Vector3(pelvisX + s * D.hipHalfWidth, pelvisY, pelvisZ)
  const rearHipV = new THREE.Vector3(pelvisX - s * D.hipHalfWidth, pelvisY, pelvisZ)

  const frontIK = solveTwoBoneIK(frontAnkleV, frontHipV, frontBendHint, D.shankLength, D.thighLength)
  const rearIK = solveTwoBoneIK(rearAnkleV, rearHipV, rearBendHint, D.shankLength, D.thighLength)
  const poseLimited = frontIK.limited || rearIK.limited

  // Torso orientation: torsoLeanDeg (+ bends forward toward toe edge, - leans back toward heel edge)
  const torsoRad = degToRad(clamp(torsoLeanDeg, -25, 35))
  const torsoDir = new THREE.Vector3(0, Math.cos(torsoRad), Math.sin(torsoRad)).normalize()
  const shoulderCenterV = pelvisV.clone().addScaledVector(torsoDir, D.torsoLength)
  const headV = shoulderCenterV.clone().addScaledVector(torsoDir, D.neckHeadOffset)

  // Shoulders & relaxed arms rotated by torsoYawDeg (+ turns chest/shoulders toward nose)
  const clampedTorsoYawDeg = clamp(torsoYawDeg, -45, 45)
  const torsoYawQuat = new THREE.Quaternion().setFromAxisAngle(
    torsoDir,
    s * degToRad(clampedTorsoYawDeg)
  )
  const rotUpper = (offset: THREE.Vector3) =>
    shoulderCenterV.clone().add(offset.applyQuaternion(torsoYawQuat))

  const frontShoulderV = rotUpper(new THREE.Vector3(s * D.shoulderHalfWidth, 0, 0))
  const rearShoulderV = rotUpper(new THREE.Vector3(-s * D.shoulderHalfWidth, 0, 0))

  const frontElbowV = rotUpper(new THREE.Vector3(s * (D.shoulderHalfWidth + 0.13), -0.22, 0.08))
  const rearElbowV = rotUpper(new THREE.Vector3(-s * (D.shoulderHalfWidth + 0.13), -0.22, 0.06))
  const frontWristV = rotUpper(new THREE.Vector3(s * (D.shoulderHalfWidth + 0.24), -0.39, 0.22))
  const rearWristV = rotUpper(new THREE.Vector3(-s * (D.shoulderHalfWidth + 0.24), -0.39, 0.18))

  // Segment-weighted COM in Board frame (Winter 2009 fractions)
  const trunkCom = pelvisV.clone().lerp(shoulderCenterV, 0.45)
  const frontThighCom = frontHipV.clone().lerp(frontIK.knee, 0.433)
  const rearThighCom = rearHipV.clone().lerp(rearIK.knee, 0.433)
  const frontShankCom = frontIK.knee.clone().lerp(frontAnkleV, 0.433)
  const rearShankCom = rearIK.knee.clone().lerp(rearAnkleV, 0.433)
  const frontUpperArmCom = frontShoulderV.clone().lerp(frontElbowV, 0.436)
  const rearUpperArmCom = rearShoulderV.clone().lerp(rearElbowV, 0.436)
  const frontForearmCom = frontElbowV.clone().lerp(frontWristV, 0.682)
  const rearForearmCom = rearElbowV.clone().lerp(rearWristV, 0.682)

  const comBVec = new THREE.Vector3()
    .addScaledVector(headV, SEGMENT_WEIGHTS.head)
    .addScaledVector(trunkCom, SEGMENT_WEIGHTS.trunk)
    .addScaledVector(frontThighCom, SEGMENT_WEIGHTS.thighEach)
    .addScaledVector(rearThighCom, SEGMENT_WEIGHTS.thighEach)
    .addScaledVector(frontShankCom, SEGMENT_WEIGHTS.shankEach)
    .addScaledVector(rearShankCom, SEGMENT_WEIGHTS.shankEach)
    .addScaledVector(frontAnkleV, SEGMENT_WEIGHTS.footEach)
    .addScaledVector(rearAnkleV, SEGMENT_WEIGHTS.footEach)
    .addScaledVector(frontUpperArmCom, SEGMENT_WEIGHTS.upperArmEach)
    .addScaledVector(rearUpperArmCom, SEGMENT_WEIGHTS.upperArmEach)
    .addScaledVector(frontForearmCom, SEGMENT_WEIGHTS.forearmHandEach)
    .addScaledVector(rearForearmCom, SEGMENT_WEIGHTS.forearmHandEach)

  const jointsB: PostureJoints = {
    pelvis: toVec3(pelvisV),
    frontHip: toVec3(frontHipV),
    rearHip: toVec3(rearHipV),
    frontKnee: toVec3(frontIK.knee),
    rearKnee: toVec3(rearIK.knee),
    frontAnkle: toVec3(frontAnkleV),
    rearAnkle: toVec3(rearAnkleV),
    shoulderCenter: toVec3(shoulderCenterV),
    head: toVec3(headV),
    frontShoulder: toVec3(frontShoulderV),
    rearShoulder: toVec3(rearShoulderV),
    frontElbow: toVec3(frontElbowV),
    rearElbow: toVec3(rearElbowV),
    frontWrist: toVec3(frontWristV),
    rearWrist: toVec3(rearWristV),
  }

  const mapS = (pt: Vec3) => boardPointToSlope(pt, boardSlopeQuat, boardCenterInSlope)
  const jointsS: PostureJoints = {
    pelvis: mapS(jointsB.pelvis),
    frontHip: mapS(jointsB.frontHip),
    rearHip: mapS(jointsB.rearHip),
    frontKnee: mapS(jointsB.frontKnee),
    rearKnee: mapS(jointsB.rearKnee),
    frontAnkle: mapS(jointsB.frontAnkle),
    rearAnkle: mapS(jointsB.rearAnkle),
    shoulderCenter: mapS(jointsB.shoulderCenter),
    head: mapS(jointsB.head),
    frontShoulder: mapS(jointsB.frontShoulder),
    rearShoulder: mapS(jointsB.rearShoulder),
    frontElbow: mapS(jointsB.frontElbow),
    rearElbow: mapS(jointsB.rearElbow),
    frontWrist: mapS(jointsB.frontWrist),
    rearWrist: mapS(jointsB.rearWrist),
  }

  const comB = toVec3(comBVec)
  const comS = mapS(comB)
  // Vertical gravity plumb-line projection onto the snow plane (y_S = 0)
  const comProjectionS: Vec3 = {
    x: comS.x,
    y: 0,
    z: comS.z + comS.y * Math.tan(degToRad(slopeAngleDeg)),
  }

  const dx = comProjectionS.x - boardCenterInSlope.x
  const dz = comProjectionS.z - boardCenterInSlope.z
  const comDistanceToBoardCenterM = Math.hypot(dx, dz)

  // Express COM projection offset in board's yaw-aligned snow axes
  const noseVec = new THREE.Vector3(s, 0, 0).applyQuaternion(boardSlopeQuat)
  noseVec.y = 0
  if (noseVec.lengthSq() > 1e-6) noseVec.normalize()
  const toeVec = new THREE.Vector3(0, 0, 1).applyQuaternion(boardSlopeQuat)
  toeVec.y = 0
  if (toeVec.lengthSq() > 1e-6) toeVec.normalize()

  const projOffsetVec = new THREE.Vector3(dx, 0, dz)
  const comForeAftOffsetM = projOffsetVec.dot(noseVec)
  const comLateralOffsetM = projOffsetVec.dot(toeVec)

  // Support region is roughly +-0.40 m fore/aft (binding outer edges) and +-0.16 m toe/heel (board + boot overhang)
  const isComOverSupport =
    Math.abs(comForeAftOffsetM) <= DEFAULT_STANCE_WIDTH_M / 2 + 0.14 &&
    Math.abs(comLateralOffsetM) <= 0.16

  // Computed anatomical joint angles
  const frontKneeFlexionDeg = computeKneeFlexionDeg(frontAnkleV, frontIK.knee, frontHipV)
  const rearKneeFlexionDeg = computeKneeFlexionDeg(rearAnkleV, rearIK.knee, rearHipV)
  const frontAnkleFlexionDeg = computeAnkleFlexionDeg(frontAnkleV, frontIK.knee)
  const rearAnkleFlexionDeg = computeAnkleFlexionDeg(rearAnkleV, rearIK.knee)

  // Hip flexion approximated between average thigh direction and torso vector
  const avgThighDir = frontHipV
    .clone()
    .sub(frontIK.knee)
    .add(rearHipV.clone().sub(rearIK.knee))
    .normalize()
  const hipFlexionDeg = radToDeg(Math.acos(clamp(avgThighDir.dot(torsoDir), -1, 1)))

  return {
    jointsB,
    jointsS,
    comB,
    comS,
    comProjectionS,
    comDistanceToBoardCenterM,
    comLateralOffsetM,
    comForeAftOffsetM,
    isComOverSupport,
    poseLimited,
    angles: {
      hipFlexionDeg,
      torsoLeanDeg: clamp(torsoLeanDeg, -25, 35),
      torsoYawDeg: clampedTorsoYawDeg,
      frontKneeFlexionDeg,
      rearKneeFlexionDeg,
      frontAnkleFlexionDeg,
      rearAnkleFlexionDeg,
    },
  }
}
