import { describe, expect, it } from 'vitest'
import { LESSONS, getLessonById } from '../../lessons/lesson-registry'
import {
  advancePlaybackTime,
  computeLessonTrajectoryInSlope,
  evaluateLessonAtTime,
  getActiveLessonStep,
  getNextStepStart,
  getPrevStepStart,
} from '../../lessons/timeline'

describe('lesson timeline engine', () => {
  it('registers all 5 beginner lessons including heel-side falling leaf with 5 steps', () => {
    expect(LESSONS.map((l) => l.id)).toEqual([
      'basic-stance',
      'heel-edge',
      'toe-edge',
      'heel-falling-leaf',
      'toe-falling-leaf',
    ])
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
  })
})
