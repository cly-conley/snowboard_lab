import * as THREE from 'three'
import { computeBoardKinematics, type BoardKinematicsResult } from './board-kinematics'
import {
  DEFAULT_SLOPE_ANGLE_DEG,
  getStanceSign,
  radToDeg,
  type SimulationInputs,
  type SnowboardState,
  type Vec3,
} from './coordinate-system'
import { edgeToSignedRollDeg, evaluateEdge, type EdgeEvaluation } from './edge-model'
import { computePosture, type PostureResult } from './posture-model'
import { evaluatePressure, type PressureEvaluation } from './pressure-model'

export type FrameWarningCode =
  | 'downhill-edge'
  | 'front-heavy-hips-back'
  | 'rear-heavy-hips-forward'
  | 'com-outside-support'
  | 'pose-limited'

export interface SimulationFrame extends SnowboardState {
  inputs: SimulationInputs
  slopeAngleDeg: number
  edge: EdgeEvaluation
  pressure: PressureEvaluation
  boardKinematics: BoardKinematicsResult
  posture: PostureResult
  /** Unnormalized illustrative velocity vector in Slope frame */
  velocitySlope: Vec3
  /** Normalized velocity vector in Slope frame (illustrative qualitative movement) */
  velocityDirSlope: Vec3
  /** Predicted illustrative trajectory points in Slope frame (y_S = 0.015) */
  trajectorySlope: Vec3[]
  warningCodes: FrameWarningCode[]
}

/**
 * Pure, deterministic kinematic evaluation from SimulationInputs -> SimulationFrame.
 * Independent of React and Three.js rendering.
 */
export function computeSimulationFrame(
  inputs: SimulationInputs,
  slopeAngleDeg = DEFAULT_SLOPE_ANGLE_DEG
): SimulationFrame {
  const signedRollDeg = edgeToSignedRollDeg(inputs.edgeType, inputs.edgeAngle)
  const boardKinematics = computeBoardKinematics({
    stance: inputs.stance,
    facing: inputs.facing,
    headingDeg: inputs.heading,
    courseHeadingDeg: inputs.courseHeadingDeg,
    pitchNoseUpDeg: inputs.pitch,
    signedRollDeg,
    slopeAngleDeg,
  })

  const edge = evaluateEdge(
    inputs.edgeType,
    inputs.edgeAngle,
    boardKinematics.effectiveFacing,
    inputs.pitch,
    boardKinematics.yawRad
  )
  const pressure = evaluatePressure(inputs.frontFootPressure, inputs.hipForeAft)

  const posture = computePosture({
    stance: inputs.stance,
    edgeType: edge.edgeType,
    edgeAngleDeg: edge.requestedEdgeAngleDeg,
    hipForeAft: inputs.hipForeAft,
    hipToeHeel: inputs.hipToeHeel,
    autoBalance: inputs.autoBalance,
    kneeFlexion: inputs.kneeFlexion,
    torsoLeanDeg: inputs.torsoLean,
    torsoYawDeg: inputs.torsoYaw ?? 0,
    boardSlopeQuat: boardKinematics.boardSlopeQuat,
    boardCenterInSlope: boardKinematics.boardCenterInSlope,
    slopeAngleDeg,
  })

  // Unified continuous qualitative velocity in Slope frame (X_S, Z_S):
  // - Sideslip down the fall line (+Z_S) decreases as edge engagement increases
  // - Forward/traverse velocity along the board nose axis scales with noseDirFlat.z
  //   (equivalent to sin(heading) for legacy inputs, and smooth across 360 deg for J/C/S turns)
  const sideslipSpeed = (1 - 0.85 * edge.engagementLevel) * 1.6
  const s = getStanceSign(inputs.stance)
  const noseDirFlat = new THREE.Vector3(s, 0, 0).applyQuaternion(boardKinematics.boardSlopeQuat)
  noseDirFlat.y = 0
  if (noseDirFlat.lengthSq() > 1e-6) {
    noseDirFlat.normalize()
  } else {
    noseDirFlat.set(1, 0, 0)
  }

  const traverseSpeed = noseDirFlat.z * (0.45 + 1.35 * edge.engagementLevel)
  const velocityVec = new THREE.Vector3(0, 0, sideslipSpeed).addScaledVector(
    noseDirFlat,
    traverseSpeed
  )

  const speed = velocityVec.length()
  const velocityDirVec =
    speed > 1e-4 ? velocityVec.clone().divideScalar(speed) : new THREE.Vector3(0, 0, 1)

  // Movement direction in degrees relative to fall line (+Z_S)
  const movementDirection = radToDeg(Math.atan2(velocityDirVec.x, velocityDirVec.z))

  // Deterministic 10-step illustrative trajectory path in Slope frame
  const trajectorySlope: Vec3[] = []
  const stepDist = 0.16
  for (let i = 0; i <= 10; i++) {
    trajectorySlope.push({
      x: velocityDirVec.x * i * stepDist,
      y: 0.015,
      z: velocityDirVec.z * i * stepDist,
    })
  }

  const warningCodes: FrameWarningCode[] = []
  if (edge.warningCode) {
    warningCodes.push(edge.warningCode)
  }
  if (pressure.hintCode) {
    warningCodes.push(pressure.hintCode)
  }
  if (!posture.isComOverSupport) {
    warningCodes.push('com-outside-support')
  }
  if (posture.poseLimited) {
    warningCodes.push('pose-limited')
  }

  return {
    inputs,
    slopeAngleDeg,
    stance: inputs.stance,
    edgeType: edge.edgeType,
    edgeAngle: Number(edge.reportedEdgeAngleDeg.toFixed(1)),
    frontFootPressure: pressure.frontFootPressure,
    rearFootPressure: pressure.rearFootPressure,
    centerOfMass: posture.comS,
    joints: {
      hipFlexion: Math.round(posture.angles.hipFlexionDeg),
      torsoLean: Math.round(posture.angles.torsoLeanDeg),
      torsoYaw: Math.round(posture.angles.torsoYawDeg),
      frontKneeFlexion: Math.round(posture.angles.frontKneeFlexionDeg),
      rearKneeFlexion: Math.round(posture.angles.rearKneeFlexionDeg),
      frontAnkleFlexion: Math.round(posture.angles.frontAnkleFlexionDeg),
      rearAnkleFlexion: Math.round(posture.angles.rearAnkleFlexionDeg),
    },
    board: {
      roll: Number(boardKinematics.rollDeg.toFixed(1)),
      pitch: Number(boardKinematics.pitchDeg.toFixed(1)),
      yaw: Number(boardKinematics.yawDeg.toFixed(1)),
    },
    movementDirection: Number(movementDirection.toFixed(1)),
    edge,
    pressure,
    boardKinematics,
    posture,
    velocitySlope: {
      x: velocityVec.x,
      y: 0,
      z: velocityVec.z,
    },
    velocityDirSlope: {
      x: velocityDirVec.x,
      y: velocityDirVec.y,
      z: velocityDirVec.z,
    },
    trajectorySlope,
    warningCodes,
  }
}
