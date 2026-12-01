import { describe, expect, it } from 'vitest'
import { computeSimulationFrame, type FrameWarningCode } from '../../engine/motion-engine'
import { evaluateEdge } from '../../engine/edge-model'
import { SEGMENT_WEIGHTS } from '../../engine/posture-model'
import { evaluatePressure, pressurePercentToColor } from '../../engine/pressure-model'
import { formatWarningEn } from '../../engine/warning-messages'
import { DEFAULT_SIMULATION_INPUTS } from '../../store/simulation-store'

describe('pressure, edge, COM, and qualitative motion engine', () => {
  it('always keeps front + rear foot pressure summing to 100%', () => {
    for (const val of [-10, 0, 23, 50, 77, 100, 120]) {
      const res = evaluatePressure(val, 0)
      expect(res.frontFootPressure + res.rearFootPressure).toBe(100)
    }
    expect(pressurePercentToColor(0)).toBe('rgb(47, 128, 237)')
    expect(pressurePercentToColor(100)).toBe('rgb(242, 153, 74)')
  })

  it('matches reported snow-plane edge angle to requested edge angle when pitch is 0', () => {
    const heel = evaluateEdge('heel', 24, 'downhill', 0)
    expect(heel.signedRollDeg).toBe(-24)
    expect(heel.reportedEdgeAngleDeg).toBeCloseTo(24, 5)
    expect(heel.isUphillEdge).toBe(true)
    expect(heel.warningCode).toBeNull()

    const downhillCatch = evaluateEdge('toe', 20, 'downhill', 0)
    expect(downhillCatch.isUphillEdge).toBe(false)
    expect(downhillCatch.warningCode).toBe('downhill-edge')
  })

  it('has segment COM weights summing exactly to 1.0', () => {
    const sum =
      SEGMENT_WEIGHTS.head +
      SEGMENT_WEIGHTS.trunk +
      2 *
        (SEGMENT_WEIGHTS.thighEach +
          SEGMENT_WEIGHTS.shankEach +
          SEGMENT_WEIGHTS.footEach +
          SEGMENT_WEIGHTS.upperArmEach +
          SEGMENT_WEIGHTS.forearmHandEach)
    expect(sum).toBeCloseTo(1, 6)
  })

  it('keeps COM near mid-plane in neutral stance, flips X symmetrically for goofy, and lowers COM with knee flexion', () => {
    const straight = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      stance: 'regular',
      edgeType: 'flat',
      edgeAngle: 0,
      hipForeAft: 0,
      hipToeHeel: 0,
      kneeFlexion: 0.1,
    })
    const straightGoofy = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      stance: 'goofy',
      edgeType: 'flat',
      edgeAngle: 0,
      hipForeAft: 0,
      hipToeHeel: 0,
      kneeFlexion: 0.1,
    })
    const crouched = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      edgeType: 'flat',
      edgeAngle: 0,
      hipForeAft: 0,
      hipToeHeel: 0,
      kneeFlexion: 0.9,
    })

    // Within 1 cm of mid-plane (small 1.2 mm offset comes from +15 deg / -6 deg duck stance)
    expect(Math.abs(straight.posture.comB.x)).toBeLessThan(0.01)
    expect(straight.posture.comB.x).toBeCloseTo(-straightGoofy.posture.comB.x, 6)
    expect(crouched.posture.comB.y).toBeLessThan(straight.posture.comB.y)
    expect(crouched.joints.frontKneeFlexion).toBeGreaterThan(straight.joints.frontKneeFlexion)
  })

  it('satisfies qualitative modeling rules: pressure alone does not steer board; edge increases engagement; heading steers path', () => {
    const base = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      edgeType: 'heel',
      edgeAngle: 20,
      heading: 0,
      frontFootPressure: 50,
    })
    const frontHeavy = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      edgeType: 'heel',
      edgeAngle: 20,
      heading: 0,
      frontFootPressure: 85,
    })

    // Changing pressure alone does not change board orientation, posture, or trajectory
    expect(frontHeavy.board.yaw).toBe(base.board.yaw)
    expect(frontHeavy.movementDirection).toBe(base.movementDirection)
    expect(frontHeavy.posture.comB.x).toBeCloseTo(base.posture.comB.x, 6)
    expect(frontHeavy.frontFootPressure).toBe(85)
    expect(frontHeavy.rearFootPressure).toBe(15)

    // Steeper edge angle increases engagement and reduces pure down-fall-line sideslip component
    const lowEdge = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      edgeType: 'heel',
      edgeAngle: 5,
      heading: 25,
    })
    const highEdge = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      edgeType: 'heel',
      edgeAngle: 32,
      heading: 25,
    })
    expect(highEdge.edge.engagementLevel).toBeGreaterThan(lowEdge.edge.engagementLevel)
    expect(Math.abs(highEdge.movementDirection)).toBeGreaterThan(Math.abs(lowEdge.movementDirection))
  })

  it('formats distinct non-empty English warning messages for all FrameWarningCode values', () => {
    const codes: FrameWarningCode[] = [
      'downhill-edge',
      'front-heavy-hips-back',
      'rear-heavy-hips-forward',
      'com-outside-support',
      'pose-limited',
    ]
    const messages = codes.map((code) =>
      formatWarningEn(code, { edgeType: 'toe', facing: 'downhill' })
    )
    for (const msg of messages) {
      expect(msg.trim().length).toBeGreaterThan(0)
    }
    expect(new Set(messages).size).toBe(codes.length)
  })

  it('exempts downhill-edge warnings inside the ±15 deg fall-line transition zone', () => {
    const fallLine = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      courseHeadingDeg: 90,
      edgeType: 'toe',
      edgeAngle: 12,
    })
    expect(fallLine.edge.isFallLineTransition).toBe(true)
    expect(fallLine.edge.warningCode).toBeNull()
    expect(fallLine.warningCodes).not.toContain('downhill-edge')

    // Outside ±15 deg (e.g. 135 deg -> facing uphill -> heel edge is downhill)
    const outsideTransition = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      courseHeadingDeg: 135,
      edgeType: 'heel',
      edgeAngle: 20,
    })
    expect(outsideTransition.edge.isFallLineTransition).toBe(false)
    expect(outsideTransition.edge.warningCode).toBe('downhill-edge')
  })

  it('rotates shoulders symmetrically with torsoYaw across regular and goofy stances', () => {
    const reg = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      stance: 'regular',
      torsoYaw: 30,
    })
    const goofy = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      stance: 'goofy',
      torsoYaw: 30,
    })
    expect(reg.joints.torsoYaw).toBe(30)
    expect(goofy.joints.torsoYaw).toBe(30)
    expect(reg.posture.jointsB.frontShoulder.z).toBeCloseTo(goofy.posture.jointsB.frontShoulder.z, 5)
    expect(reg.posture.jointsB.frontShoulder.x).toBeCloseTo(-goofy.posture.jointsB.frontShoulder.x, 5)
    expect(Math.abs(reg.posture.jointsB.frontShoulder.z)).toBeGreaterThan(0.05)
  })
})
