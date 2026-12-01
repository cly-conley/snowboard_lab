import * as THREE from 'three'
import {
  BOARD_LENGTH_M,
  BOARD_WIDTH_M,
  DEFAULT_SLOPE_ANGLE_DEG,
  DEFAULT_STANCE_WIDTH_M,
  boardPointToSlope,
  courseHeadingDegToBoardYawRad,
  degToRad,
  deriveFacingFromYawRad,
  getBindingXPositions,
  getBoardSlopeQuaternion,
  getSlopeToWorldQuaternion,
  getStanceSign,
  headingDegToBoardYawRad,
  radToDeg,
  type RiderFacing,
  type Stance,
  type Vec3,
} from './coordinate-system'

export interface BoardKinematicsResult {
  yawRad: number
  yawDeg: number
  effectiveFacing: RiderFacing
  pitchDeg: number
  rollDeg: number
  worldRollDeg: number
  worldPitchDeg: number
  worldYawDeg: number
  boardSlopeQuat: THREE.Quaternion
  boardCenterInSlope: Vec3
  noseInSlope: Vec3
  tailInSlope: Vec3
  frontBindingInSlope: Vec3
  rearBindingInSlope: Vec3
  toeEdgeMidInSlope: Vec3
  heelEdgeMidInSlope: Vec3
  supportPolygonInSlope: Vec3[]
}

/**
 * Compute board orientation, edge-contact lift, and key reference points in Slope frame (S).
 */
export function computeBoardKinematics(params: {
  stance: Stance
  facing: RiderFacing
  headingDeg: number
  courseHeadingDeg?: number
  pitchNoseUpDeg: number
  signedRollDeg: number
  slopeAngleDeg?: number
}): BoardKinematicsResult {
  const {
    stance,
    facing,
    headingDeg,
    courseHeadingDeg,
    pitchNoseUpDeg,
    signedRollDeg,
    slopeAngleDeg = DEFAULT_SLOPE_ANGLE_DEG,
  } = params

  const yawRad =
    courseHeadingDeg !== undefined
      ? courseHeadingDegToBoardYawRad(courseHeadingDeg, stance)
      : headingDegToBoardYawRad(headingDeg, stance, facing)
  const effectiveFacing =
    courseHeadingDeg !== undefined ? deriveFacingFromYawRad(yawRad) : facing
  const boardSlopeQuat = getBoardSlopeQuaternion(yawRad, pitchNoseUpDeg, signedRollDeg, stance)

  // Raise board center along +Y_S so the engaged edge touches snow surface (y_S = 0)
  const halfWidth = BOARD_WIDTH_M / 2
  const rollLift = halfWidth * Math.sin(degToRad(Math.abs(signedRollDeg)))
  const pitchLift = 0.25 * Math.sin(degToRad(Math.abs(pitchNoseUpDeg)))
  const boardCenterInSlope: Vec3 = {
    x: 0,
    y: rollLift + pitchLift,
    z: 0,
  }

  const s = getStanceSign(stance)
  const halfLen = BOARD_LENGTH_M / 2
  const { frontX, rearX } = getBindingXPositions(stance, DEFAULT_STANCE_WIDTH_M)

  const noseInSlope = boardPointToSlope({ x: s * halfLen, y: 0, z: 0 }, boardSlopeQuat, boardCenterInSlope)
  const tailInSlope = boardPointToSlope({ x: -s * halfLen, y: 0, z: 0 }, boardSlopeQuat, boardCenterInSlope)
  const frontBindingInSlope = boardPointToSlope({ x: frontX, y: 0.02, z: 0 }, boardSlopeQuat, boardCenterInSlope)
  const rearBindingInSlope = boardPointToSlope({ x: rearX, y: 0.02, z: 0 }, boardSlopeQuat, boardCenterInSlope)
  const toeEdgeMidInSlope = boardPointToSlope({ x: 0, y: 0, z: halfWidth }, boardSlopeQuat, boardCenterInSlope)
  const heelEdgeMidInSlope = boardPointToSlope({ x: 0, y: 0, z: -halfWidth }, boardSlopeQuat, boardCenterInSlope)

  // Support polygon projected onto snow plane (y_S = 0) between outer edges of bindings
  const supportHalfX = DEFAULT_STANCE_WIDTH_M / 2 + 0.14
  const supportHalfZ = halfWidth * 0.92
  const supportLocal: Vec3[] = [
    { x: -supportHalfX, y: 0, z: -supportHalfZ },
    { x: supportHalfX, y: 0, z: -supportHalfZ },
    { x: supportHalfX, y: 0, z: supportHalfZ },
    { x: -supportHalfX, y: 0, z: supportHalfZ },
  ]
  const supportPolygonInSlope = supportLocal.map((pt) => {
    const p = boardPointToSlope(pt, boardSlopeQuat, boardCenterInSlope)
    return { x: p.x, y: 0, z: p.z }
  })

  // World-frame Euler angles (distinct from slope-relative edge angle)
  const slopeToWorld = getSlopeToWorldQuaternion(slopeAngleDeg)
  const worldQuat = slopeToWorld.clone().multiply(boardSlopeQuat)
  const worldEuler = new THREE.Euler().setFromQuaternion(worldQuat, 'YZX')

  return {
    yawRad,
    yawDeg: radToDeg(yawRad),
    effectiveFacing,
    pitchDeg: pitchNoseUpDeg,
    rollDeg: signedRollDeg,
    worldRollDeg: radToDeg(worldEuler.x),
    worldPitchDeg: radToDeg(worldEuler.z),
    worldYawDeg: radToDeg(worldEuler.y),
    boardSlopeQuat,
    boardCenterInSlope,
    noseInSlope,
    tailInSlope,
    frontBindingInSlope,
    rearBindingInSlope,
    toeEdgeMidInSlope,
    heelEdgeMidInSlope,
    supportPolygonInSlope,
  }
}
