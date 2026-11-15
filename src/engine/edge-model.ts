import { clamp, degToRad, radToDeg, type EdgeType, type RiderFacing } from './coordinate-system'

export interface EdgeEvaluation {
  edgeType: EdgeType
  /** Unsigned requested edge angle in deg (0..45) */
  requestedEdgeAngleDeg: number
  /** Signed board roll around +X_B in deg (+ = toe down, - = heel down) */
  signedRollDeg: number
  /** True angle between board lateral axis and snow plane in deg */
  reportedEdgeAngleDeg: number
  /** Qualitative edge engagement factor 0..1 (illustrative) */
  engagementLevel: number
  /** True if the engaged edge is the uphill edge (or flat base) */
  isUphillEdge: boolean
  /** Structured warning code for UI/i18n layers */
  warningCode: 'downhill-edge' | null
  /** Educational warning if downhill edge is engaged */
  warning: string | null
}

/**
 * Convert edge type + unsigned edge angle (0..45 deg) into signed roll around +X_B.
 * Positive roll lowers the toe edge (+Z_B); negative roll lowers the heel edge (-Z_B).
 */
export function edgeToSignedRollDeg(edgeType: EdgeType, edgeAngleDeg: number): number {
  const angle = clamp(edgeAngleDeg, 0, 45)
  if (edgeType === 'flat' || angle === 0) return 0
  return edgeType === 'toe' ? angle : -angle
}

/**
 * Determine whether the engaged edge is on the uphill side of the board.
 * Facing downhill (+Z_S) -> heel edge (-Z_B) is uphill.
 * Facing uphill (-Z_S)   -> toe edge (+Z_B) is uphill.
 */
export function isEngagedEdgeUphill(edgeType: EdgeType, facing: RiderFacing): boolean {
  if (edgeType === 'flat') return true
  if (facing === 'downhill') return edgeType === 'heel'
  return edgeType === 'toe'
}

/**
 * Evaluate edge engagement, true snow-plane edge angle, and downhill-edge warnings.
 */
export function evaluateEdge(
  edgeType: EdgeType,
  edgeAngleDeg: number,
  facing: RiderFacing,
  pitchNoseUpDeg: number
): EdgeEvaluation {
  const requestedEdgeAngleDeg = edgeType === 'flat' ? 0 : clamp(edgeAngleDeg, 0, 45)
  const signedRollDeg = edgeToSignedRollDeg(edgeType, requestedEdgeAngleDeg)

  // Lateral axis (0,0,1) after R_z(pitch) * R_x(roll) has Y_S component:
  // R_z(p) * (0, -sin(r), cos(r)) -> y = -sin(r)*cos(p)
  const rollRad = degToRad(signedRollDeg)
  const pitchRad = degToRad(pitchNoseUpDeg)
  const sinLateralY = Math.abs(Math.sin(rollRad) * Math.cos(pitchRad))
  const reportedEdgeAngleDeg = radToDeg(Math.asin(clamp(sinLateralY, 0, 1)))

  const engagementLevel =
    edgeType === 'flat' || requestedEdgeAngleDeg === 0
      ? 0
      : clamp(requestedEdgeAngleDeg / 28, 0, 1)

  const isUphillEdge =
    requestedEdgeAngleDeg < 2 ? true : isEngagedEdgeUphill(edgeType, facing)

  const warningCode = !isUphillEdge ? 'downhill-edge' : null
  const warning = !isUphillEdge
    ? `Downhill (${edgeType}) edge engaged while facing ${facing} — high edge-catch risk.`
    : null

  return {
    edgeType: requestedEdgeAngleDeg === 0 ? 'flat' : edgeType,
    requestedEdgeAngleDeg,
    signedRollDeg,
    reportedEdgeAngleDeg,
    engagementLevel,
    isUphillEdge,
    warningCode,
    warning,
  }
}
