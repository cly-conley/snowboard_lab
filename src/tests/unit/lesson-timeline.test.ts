import { describe, expect, it } from 'vitest'
import { computeMinimapGeometry } from '../../components/simulator/minimap-geometry'
import { computeSimulationFrame } from '../../engine/motion-engine'
import { LESSONS, getLessonById } from '../../lessons/lesson-registry'
import {
  advancePlaybackTime,
  centerTrajectoryAtTime,
  computeLessonTrajectoryInSlope,
  evaluateLessonAtTime,
  getActiveLessonStep,
  getNextStepStart,
  getPrevStepStart,
  integrateLessonTrajectory,
} from '../../lessons/timeline'

describe('lesson timeline engine', () => {
  it('registers all 5 beginner and 3 intermediate lessons with expected levels and numbers', () => {
    expect(LESSONS.map((l) => l.id)).toEqual([
      'basic-stance',
      'heel-edge',
      'toe-edge',
      'heel-falling-leaf',
      'toe-falling-leaf',
      'j-turn',
      'c-turn',
      's-turn',
    ])
    expect(LESSONS.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(LESSONS.slice(0, 5).every((l) => l.level === 'beginner')).toBe(true)
    expect(LESSONS.slice(5).every((l) => l.level === 'intermediate')).toBe(true)

    const hfl = getLessonById('heel-falling-leaf')
    expect(hfl.steps).toHaveLength(5)
    expect(hfl.animation.loop).toBe(true)
  })

  it('evaluates heel-side falling leaf deterministically across all 5 steps and preserves goofy stance', () => {
    const hfl = getLessonById('heel-falling-leaf')
    const atStart = evaluateLessonAtTime(hfl, 0, 'goofy')
    expect(atStart.stance).toBe('goofy')
    expect(atStart.edgeType).toBe('heel')
    expect(atStart.heading).toBe(0)
    expect(atStart.frontFootPressure).toBe(50)

    const atTraverse1 = evaluateLessonAtTime(hfl, 5.5, 'regular')
    expect(atTraverse1.heading).toBeGreaterThan(20)
    expect(atTraverse1.frontFootPressure).toBeGreaterThan(55)

    const atReverse = evaluateLessonAtTime(hfl, 11.5, 'regular')
    expect(atReverse.heading).toBeLessThan(-20)
    expect(atReverse.frontFootPressure).toBeLessThan(45)
  })

  it('tracks active step, step navigation, and looping playback progression', () => {
    const hfl = getLessonById('heel-falling-leaf')
    expect(getActiveLessonStep(hfl, 0).index).toBe(0)
    expect(getActiveLessonStep(hfl, 3.0).index).toBe(1)
    expect(getActiveLessonStep(hfl, 10.0).index).toBe(4)

    const nextT = getNextStepStart(hfl, 0.5)
    expect(nextT).toBe(hfl.steps[1].start)
    expect(getPrevStepStart(hfl, nextT + 0.1)).toBe(hfl.steps[0].start)

    const looped = advancePlaybackTime(13.5, 1.0, 1, 14.0, true)
    expect(looped.reachedEnd).toBe(false)
    expect(looped.nextTime).toBeCloseTo(0.5, 5)
  })

  it('integrates a full zig-zag falling leaf trajectory spanning negative and positive x', () => {
    const hfl = getLessonById('heel-falling-leaf')
    const ptsAtStart = computeLessonTrajectoryInSlope(hfl, 0, 'regular')
    expect(ptsAtStart.length).toBeGreaterThan(20)
    // At t=0, rider is at origin
    expect(ptsAtStart[0].x).toBeCloseTo(0, 5)
    expect(ptsAtStart[0].z).toBeCloseTo(0, 5)
    expect(Math.max(...ptsAtStart.map((p) => p.x))).toBeGreaterThan(0.2)

    // Mid-traverse: trajectory spans both behind (-x) and ahead (+x) of the rider
    const ptsMid = computeLessonTrajectoryInSlope(hfl, 4.5, 'regular')
    const xs = ptsMid.map((p) => p.x)
    expect(Math.min(...xs)).toBeLessThan(-0.2)
    expect(Math.max(...xs)).toBeGreaterThan(0.2)

    // Split integration + centering matches computeLessonTrajectoryInSlope across timestamps
    const samples = integrateLessonTrajectory(hfl, 'regular')
    for (const t of [0, 2.25, 4.5, 9.0, hfl.animation.duration]) {
      expect(centerTrajectoryAtTime(samples, t)).toEqual(
        computeLessonTrajectoryInSlope(hfl, t, 'regular')
      )
    }
  })

  it('smoothly interpolates Heel -> Flat -> Toe edge transitions and continuous courseHeadingDeg across the fall line', () => {
    const syntheticCTurn = {
      ...getLessonById('heel-falling-leaf'),
      id: 'synthetic-c-turn',
      animation: {
        duration: 6,
        loop: false,
        keyframes: [
          { t: 0, inputs: { edgeType: 'heel' as const, edgeAngle: 24, courseHeadingDeg: 30, torsoYaw: 10 }, easing: 'linear' as const },
          { t: 3, inputs: { edgeType: 'flat' as const, edgeAngle: 0, courseHeadingDeg: 90, torsoYaw: 20 }, easing: 'linear' as const },
          { t: 6, inputs: { edgeType: 'toe' as const, edgeAngle: 24, courseHeadingDeg: 150, torsoYaw: 10 }, easing: 'linear' as const },
        ],
      },
    }

    const start = evaluateLessonAtTime(syntheticCTurn, 0, 'regular')
    const mid = evaluateLessonAtTime(syntheticCTurn, 3, 'regular')
    const end = evaluateLessonAtTime(syntheticCTurn, 6, 'regular')
    expect(start.edgeType).toBe('heel')
    expect(start.facing).toBe('downhill')
    expect(mid.edgeType).toBe('flat')
    expect(mid.edgeAngle).toBe(0)
    expect(mid.courseHeadingDeg).toBeCloseTo(90, 5)
    expect(mid.torsoYaw).toBeCloseTo(20, 5)
    expect(end.edgeType).toBe('toe')
    expect(end.facing).toBe('uphill')
    expect(end.courseHeadingDeg).toBeCloseTo(150, 5)

    // Integrated C-turn trajectory moves first toward +X, curves down fall line (+Z), then toward -X
    const pts = computeLessonTrajectoryInSlope(syntheticCTurn, 3, 'regular')
    const startPt = pts[0]
    const midPt = pts[Math.floor(pts.length / 2)]
    const endPt = pts[pts.length - 1]
    expect(endPt.z).toBeGreaterThan(startPt.z + 2)
    expect(midPt.x).toBeGreaterThan(startPt.x)
    expect(endPt.x).toBeLessThan(midPt.x)
  })
})

describe('intermediate turning lessons (J-turn, C-turn, S-turn)', () => {
  it('verifies J-turn keyframes, flat resets, zero warnings, stance symmetry, and J-shaped arcs', () => {
    const jTurn = getLessonById('j-turn')
    expect(jTurn.level).toBe('intermediate')
    expect(jTurn.number).toBe(6)
    expect(jTurn.steps).toHaveLength(4)
    expect(jTurn.animation.loop).toBe(true)

    const atStart = evaluateLessonAtTime(jTurn, 0, 'regular')
    expect(atStart.edgeType).toBe('flat')
    expect(atStart.edgeAngle).toBe(0)
    expect(atStart.courseHeadingDeg).toBeCloseTo(90, 5)

    const atHeelArc = evaluateLessonAtTime(jTurn, 5.6, 'regular')
    expect(atHeelArc.edgeType).toBe('heel')
    expect(atHeelArc.facing).toBe('downhill')
    expect(atHeelArc.courseHeadingDeg).toBeCloseTo(25, 5)

    const atResetFlat = evaluateLessonAtTime(jTurn, 7.4, 'regular')
    expect(atResetFlat.edgeType).toBe('flat')
    expect(atResetFlat.edgeAngle).toBe(0)
    expect(atResetFlat.courseHeadingDeg).toBeCloseTo(90, 5)

    const atToeArc = evaluateLessonAtTime(jTurn, 12.4, 'regular')
    expect(atToeArc.edgeType).toBe('toe')
    expect(atToeArc.facing).toBe('uphill')
    expect(atToeArc.courseHeadingDeg).toBeCloseTo(155, 5)

    for (const stance of ['regular', 'goofy'] as const) {
      for (let t = 0; t <= jTurn.animation.duration + 1e-6; t += 0.1) {
        const inputs = evaluateLessonAtTime(jTurn, Math.min(t, jTurn.animation.duration), stance)
        const frame = computeSimulationFrame(inputs)
        expect(frame.warningCodes).toEqual([])
      }
    }

    const regSamples = integrateLessonTrajectory(jTurn, 'regular')
    const goofySamples = integrateLessonTrajectory(jTurn, 'goofy')
    expect(regSamples).toHaveLength(goofySamples.length)

    for (let i = 0; i < regSamples.length; i++) {
      expect(goofySamples[i].pos.x).toBeCloseTo(-regSamples[i].pos.x, 5)
      expect(goofySamples[i].pos.z).toBeCloseTo(regSamples[i].pos.z, 5)
      if (i > 0) {
        expect(regSamples[i].pos.z).toBeGreaterThanOrEqual(regSamples[i - 1].pos.z)
      }
    }

    // Initial flat-base stem moves straight down fall line (x ~ 0)
    const stemSamples = regSamples.filter((s) => s.t <= 1.5)
    expect(stemSamples.every((s) => Math.abs(s.pos.x) < 0.01)).toBe(true)

    // Heel J-arc curves into +X, then toe J-arc curves back toward smaller X
    const maxX = Math.max(...regSamples.map((s) => s.pos.x))
    const endPos = regSamples[regSamples.length - 1].pos
    expect(maxX).toBeGreaterThan(2.0)
    expect(endPos.x).toBeLessThan(0.8)
    expect(endPos.z).toBeGreaterThan(20)
  })

  it('verifies C-turn flat-base transition, torsoYaw lead, zero warnings, stance symmetry, and C-curve', () => {
    const cTurn = getLessonById('c-turn')
    expect(cTurn.level).toBe('intermediate')
    expect(cTurn.number).toBe(7)
    expect(cTurn.steps).toHaveLength(4)
    expect(cTurn.animation.loop).toBe(false)

    const atStart = evaluateLessonAtTime(cTurn, 0, 'regular')
    expect(atStart.edgeType).toBe('heel')
    expect(atStart.courseHeadingDeg).toBeCloseTo(30, 5)
    expect(atStart.hipToeHeel).toBeLessThan(0)

    const atFallLine = evaluateLessonAtTime(cTurn, 4.8, 'regular')
    expect(atFallLine.edgeType).toBe('flat')
    expect(atFallLine.edgeAngle).toBe(0)
    expect(atFallLine.courseHeadingDeg).toBeCloseTo(90, 5)
    expect(atFallLine.hipToeHeel).toBeCloseTo(0, 5)
    expect(atFallLine.torsoYaw).toBeCloseTo(20, 5)
    expect(atFallLine.frontFootPressure).toBeGreaterThanOrEqual(58)

    const atToeFinish = evaluateLessonAtTime(cTurn, 9.0, 'regular')
    expect(atToeFinish.edgeType).toBe('toe')
    expect(atToeFinish.courseHeadingDeg).toBeCloseTo(150, 5)
    expect(atToeFinish.hipToeHeel).toBeGreaterThan(0)

    for (const stance of ['regular', 'goofy'] as const) {
      for (let t = 0; t <= cTurn.animation.duration + 1e-6; t += 0.1) {
        const inputs = evaluateLessonAtTime(cTurn, Math.min(t, cTurn.animation.duration), stance)
        const frame = computeSimulationFrame(inputs)
        expect(frame.warningCodes).toEqual([])
      }
    }

    const regSamples = integrateLessonTrajectory(cTurn, 'regular')
    const goofySamples = integrateLessonTrajectory(cTurn, 'goofy')
    expect(regSamples).toHaveLength(goofySamples.length)

    for (let i = 0; i < regSamples.length; i++) {
      expect(goofySamples[i].pos.x).toBeCloseTo(-regSamples[i].pos.x, 5)
      expect(goofySamples[i].pos.z).toBeCloseTo(regSamples[i].pos.z, 5)
      if (i > 0) {
        expect(regSamples[i].pos.z).toBeGreaterThanOrEqual(regSamples[i - 1].pos.z)
      }
    }

    const maxX = Math.max(...regSamples.map((s) => s.pos.x))
    const endPos = regSamples[regSamples.length - 1].pos
    expect(maxX).toBeGreaterThan(1.8)
    expect(endPos.x).toBeLessThan(0.2)
    expect(endPos.z).toBeGreaterThan(14)
  })

  it('verifies S-turn bidirectional flat transitions, zero warnings, stance symmetry, and S-curve bounds', () => {
    const sTurn = getLessonById('s-turn')
    expect(sTurn.level).toBe('intermediate')
    expect(sTurn.number).toBe(8)
    expect(sTurn.steps).toHaveLength(5)
    expect(sTurn.animation.loop).toBe(true)

    const atStart = evaluateLessonAtTime(sTurn, 0, 'regular')
    expect(atStart.edgeType).toBe('heel')
    expect(atStart.courseHeadingDeg).toBeCloseTo(30, 5)

    const atFirstFlat = evaluateLessonAtTime(sTurn, 4.0, 'regular')
    expect(atFirstFlat.edgeType).toBe('flat')
    expect(atFirstFlat.edgeAngle).toBe(0)
    expect(atFirstFlat.courseHeadingDeg).toBeCloseTo(90, 5)

    const atToeApex = evaluateLessonAtTime(sTurn, 8.4, 'regular')
    expect(atToeApex.edgeType).toBe('toe')
    expect(atToeApex.courseHeadingDeg).toBeCloseTo(150, 5)

    const atSecondFlat = evaluateLessonAtTime(sTurn, 12.0, 'regular')
    expect(atSecondFlat.edgeType).toBe('flat')
    expect(atSecondFlat.edgeAngle).toBe(0)
    expect(atSecondFlat.courseHeadingDeg).toBeCloseTo(90, 5)

    const atEnd = evaluateLessonAtTime(sTurn, 16.0, 'regular')
    expect(atEnd.edgeType).toBe('heel')
    expect(atEnd.courseHeadingDeg).toBeCloseTo(30, 5)

    for (const stance of ['regular', 'goofy'] as const) {
      for (let t = 0; t <= sTurn.animation.duration + 1e-6; t += 0.1) {
        const inputs = evaluateLessonAtTime(sTurn, Math.min(t, sTurn.animation.duration), stance)
        expect(inputs.courseHeadingDeg).toBeGreaterThanOrEqual(30 - 1e-6)
        expect(inputs.courseHeadingDeg).toBeLessThanOrEqual(150 + 1e-6)
        const frame = computeSimulationFrame(inputs)
        expect(frame.warningCodes).toEqual([])
      }
    }

    const regSamples = integrateLessonTrajectory(sTurn, 'regular')
    const goofySamples = integrateLessonTrajectory(sTurn, 'goofy')
    expect(regSamples).toHaveLength(goofySamples.length)

    for (let i = 0; i < regSamples.length; i++) {
      expect(goofySamples[i].pos.x).toBeCloseTo(-regSamples[i].pos.x, 5)
      expect(goofySamples[i].pos.z).toBeCloseTo(regSamples[i].pos.z, 5)
      if (i > 0) {
        expect(regSamples[i].pos.z).toBeGreaterThanOrEqual(regSamples[i - 1].pos.z)
      }
    }

    const xs = regSamples.map((s) => s.pos.x)
    expect(Math.max(...xs)).toBeGreaterThan(1.3)
    expect(Math.min(...xs)).toBeLessThan(-1.0)
    expect(regSamples[regSamples.length - 1].pos.z).toBeGreaterThan(22)
  })

  it('computes bounded isotropic minimap coordinates for J/C/S-turn trajectories', () => {
    for (const id of ['j-turn', 'c-turn', 's-turn']) {
      const lesson = getLessonById(id)
      const pts = computeLessonTrajectoryInSlope(lesson, lesson.animation.duration * 0.5, 'regular')
      const geom = computeMinimapGeometry(pts, 132, 20)
      const pairs = geom.polylinePoints.split(' ').map((pair) => pair.split(',').map(Number))
      expect(pairs.length).toBe(pts.length)
      for (const [px, py] of pairs) {
        expect(px).toBeGreaterThanOrEqual(19.9)
        expect(px).toBeLessThanOrEqual(112.1)
        expect(py).toBeGreaterThanOrEqual(19.9)
        expect(py).toBeLessThanOrEqual(112.1)
      }
      expect(geom.riderPoint.x).toBeGreaterThanOrEqual(19.9)
      expect(geom.riderPoint.x).toBeLessThanOrEqual(112.1)
    }
  })
})

