import * as THREE from 'three'
import { computeBoardKinematics, type BoardKinematicsResult } from './board-kinematics'
import {
  DEFAULT_SLOPE_ANGLE_DEG,
  degToRad,
  getStanceSign,
  radToDeg,
  type SimulationInputs,
  type SnowboardState,
  type Vec3,
} from './coordinate-system'
import { evaluateEdge, type EdgeEvaluation } from './edge-model'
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
  warnings: string[]
}

/**
 * Pure, deterministic kinematic evaluation from SimulationInputs -> SimulationFrame.
 * Independent of React and Three.js rendering.
 */
export function computeSimulationFrame(
  inputs: SimulationInputs,
  slopeAngleDeg = DEFAULT_SLOPE_ANGLE_DEG
): SimulationFrame {
  const edge = evaluateEdge(inputs.edgeType, inputs.edgeAngle, inputs.facing, inputs.pitch)
  const pressure = evaluatePressure(inputs.frontFootPressure, inputs.hipForeAft)

  const boardKinematics = computeBoardKinematics({
    stance: inputs.stance,
    facing: inputs.facing,
    headingDeg: inputs.heading,
    pitchNoseUpDeg: inputs.pitch,
    signedRollDeg: edge.signedRollDeg,
    slopeAngleDeg,
  })

  const posture = computePosture({
    stance: inputs.stance,
    edgeType: edge.edgeType,
    edgeAngleDeg: edge.requestedEdgeAngleDeg,
    hipForeAft: inputs.hipForeAft,
    hipToeHeel: inputs.hipToeHeel,
    autoBalance: inputs.autoBalance,
    kneeFlexion: inputs.kneeFlexion,
    torsoLeanDeg: inputs.torsoLean,
    boardSlopeQuat: boardKinematics.boardSlopeQuat,
    boardCenterInSlope: boardKinematics.boardCenterInSlope,
    slopeAngleDeg,
  })

  // Qualitative illustrative velocity in Slope frame (X_S, Z_S):
  // - Sideslip down the fall line (+Z_S) decreases as edge engagement increases
  // - Traverse along the board axis moves toward whichever end aims downhill (heading sign)
  const sideslipSpeed = (1 - 0.85 * edge.engagementLevel) * 1.6
  const s = getStanceSign(inputs.stance)
  const noseDirFlat = new THREE.Vector3(s, 0, 0).applyQuaternion(boardKinematics.boardSlopeQuat)
  noseDirFlat.y = 0
  if (noseDirFlat.lengthSq() > 1e-6) {
    noseDirFlat.normalize()
  } else {
    noseDirFlat.set(1, 0, 0)
  }

  const traverseSpeed = Math.sin(degToRad(inputs.heading)) * (0.45 + 1.35 * edge.engagementLevel)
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
  const warnings: string[] = []
  if (edge.warningCode && edge.warning) {
    warningCodes.push(edge.warningCode)
    warnings.push(edge.warning)
  }
  if (pressure.hintCode && pressure.consistencyHint) {
    warningCodes.push(pressure.hintCode)
    warnings.push(pressure.consistencyHint)
  }
  if (!posture.isComOverSupport) {
    warningCodes.push('com-outside-support')
    warnings.push('COM projection is outside the snowboard support zone (illustrative balance risk).')
  }
  if (posture.poseLimited) {
    warningCodes.push('pose-limited')
    warnings.push('Hip offset reached maximum anatomical leg reach and was clamped.')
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
    warnings,
  }
}
