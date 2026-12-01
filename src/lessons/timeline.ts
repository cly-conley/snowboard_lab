import {
  clamp,
  courseHeadingDegToBoardYawRad,
  deriveFacingFromYawRad,
  facingHeadingToCourseHeadingDeg,
  type SimulationInputs,
  type Stance,
  type Vec3,
} from '../engine/coordinate-system'
import { edgeToSignedRollDeg } from '../engine/edge-model'
import { computeSimulationFrame } from '../engine/motion-engine'
import { DEFAULT_SIMULATION_INPUTS } from '../store/simulation-store'
import type { Keyframe, Lesson, LessonStep } from './lesson-types'

function smoothstep(u: number): number {
  const t = clamp(u, 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

const NUMERIC_KEYS = [
  'frontFootPressure',
  'hipForeAft',
  'hipToeHeel',
  'kneeFlexion',
  'torsoLean',
  'heading',
  'pitch',
] as const

/**
 * Resolve full SimulationInputs at each keyframe by carrying forward prior keyframe fields.
 */
function resolveKeyframes(
  keyframes: Keyframe[],
  stance: Stance
): Array<{ t: number; easing: 'linear' | 'smooth'; resolved: SimulationInputs }> {
  let acc: SimulationInputs = { ...DEFAULT_SIMULATION_INPUTS, stance }
  return keyframes
    .slice()
    .sort((a, b) => a.t - b.t)
    .map((kf) => {
      acc = { ...acc, ...kf.inputs, stance }
      if (acc.courseHeadingDeg !== undefined) {
        acc.facing = deriveFacingFromYawRad(
          courseHeadingDegToBoardYawRad(acc.courseHeadingDeg, stance)
        )
      }
      return {
        t: kf.t,
        easing: kf.easing ?? 'smooth',
        resolved: { ...acc },
      }
    })
}

/**
 * Deterministically evaluate SimulationInputs at playback time `t` for a lesson.
 * Preserves the user's selected stance (regular or goofy).
 */
export function evaluateLessonAtTime(
  lesson: Lesson,
  timeSec: number,
  stance: Stance
): SimulationInputs {
  const resolved = resolveKeyframes(lesson.animation.keyframes, stance)
  if (resolved.length === 0) {
    return { ...DEFAULT_SIMULATION_INPUTS, stance }
  }

  const t = clamp(timeSec, 0, lesson.animation.duration)
  if (t <= resolved[0].t) return { ...resolved[0].resolved }
  if (t >= resolved[resolved.length - 1].t) {
    return { ...resolved[resolved.length - 1].resolved }
  }

  // Binary search / linear scan (keyframe count is small, < 20)
  let prev = resolved[0]
  let next = resolved[resolved.length - 1]
  for (let i = 0; i < resolved.length - 1; i++) {
    if (t >= resolved[i].t && t <= resolved[i + 1].t) {
      prev = resolved[i]
      next = resolved[i + 1]
      break
    }
  }

  const span = Math.max(next.t - prev.t, 1e-6)
  const rawU = clamp((t - prev.t) / span, 0, 1)
  const u = next.easing === 'linear' ? rawU : smoothstep(rawU)

  const out: SimulationInputs = {
    ...prev.resolved,
    stance,
  }

  for (const key of NUMERIC_KEYS) {
    out[key] = lerp(prev.resolved[key], next.resolved[key], u)
  }
  out.frontFootPressure = Math.round(out.frontFootPressure)
  out.torsoYaw = lerp(prev.resolved.torsoYaw ?? 0, next.resolved.torsoYaw ?? 0, u)

  // Signed edge-angle interpolation: smoothly passes through flat (0 deg) across Heel <-> Toe transitions
  const prevSignedEdge = edgeToSignedRollDeg(prev.resolved.edgeType, prev.resolved.edgeAngle)
  const nextSignedEdge = edgeToSignedRollDeg(next.resolved.edgeType, next.resolved.edgeAngle)
  const signedEdge = lerp(prevSignedEdge, nextSignedEdge, u)
  if (Math.abs(signedEdge) < 0.5) {
    out.edgeType = 'flat'
    out.edgeAngle = 0
  } else if (signedEdge > 0) {
    out.edgeType = 'toe'
    out.edgeAngle = signedEdge
  } else {
    out.edgeType = 'heel'
    out.edgeAngle = -signedEdge
  }

  // Continuous courseHeadingDeg interpolation when either adjacent keyframe specifies it
  if (
    prev.resolved.courseHeadingDeg !== undefined ||
    next.resolved.courseHeadingDeg !== undefined
  ) {
    const prevCourse =
      prev.resolved.courseHeadingDeg ??
      facingHeadingToCourseHeadingDeg(prev.resolved.facing, prev.resolved.heading)
    const nextCourse =
      next.resolved.courseHeadingDeg ??
      facingHeadingToCourseHeadingDeg(next.resolved.facing, next.resolved.heading)
    const courseHeadingDeg = lerp(prevCourse, nextCourse, u)
    out.courseHeadingDeg = courseHeadingDeg
    out.facing = deriveFacingFromYawRad(courseHeadingDegToBoardYawRad(courseHeadingDeg, stance))
  } else if (u >= 0.5) {
    out.facing = next.resolved.facing
  }

  if (u >= 0.5) {
    out.autoBalance = next.resolved.autoBalance
  }

  return out
}

export function getActiveLessonStep(
  lesson: Lesson,
  timeSec: number
): { step: LessonStep; index: number } {
  const t = clamp(timeSec, 0, lesson.animation.duration)
  for (let i = 0; i < lesson.steps.length; i++) {
    const step = lesson.steps[i]
    const isLast = i === lesson.steps.length - 1
    if (t >= step.start && (t < step.end || (isLast && t <= step.end))) {
      return { step, index: i }
    }
  }
  return { step: lesson.steps[0], index: 0 }
}

export function getNextStepStart(lesson: Lesson, timeSec: number): number {
  const { index } = getActiveLessonStep(lesson, timeSec)
  const nextIndex = Math.min(index + 1, lesson.steps.length - 1)
  return lesson.steps[nextIndex].start
}

export function getPrevStepStart(lesson: Lesson, timeSec: number): number {
  const { step, index } = getActiveLessonStep(lesson, timeSec)
  if (timeSec - step.start > 0.35 || index === 0) {
    return step.start
  }
  return lesson.steps[index - 1].start
}

export function advancePlaybackTime(
  currentTime: number,
  dtSec: number,
  speed: number,
  duration: number,
  loop: boolean
): { nextTime: number; reachedEnd: boolean } {
  const raw = currentTime + dtSec * speed
  if (raw >= duration) {
    if (loop) {
      return { nextTime: raw % duration, reachedEnd: false }
    }
    return { nextTime: duration, reachedEnd: true }
  }
  return { nextTime: Math.max(0, raw), reachedEnd: false }
}

export interface TrajectorySample {
  t: number
  pos: Vec3
}

/**
 * Integrates the qualitative slope velocity across the full lesson timeline.
 * Expensive part (calls computeSimulationFrame per step); memoize per (lesson, stance).
 */
export function integrateLessonTrajectory(
  lesson: Lesson,
  stance: Stance,
  stepSec = 0.25
): TrajectorySample[] {
  const duration = Math.max(stepSec, lesson.animation.duration)
  const samples: TrajectorySample[] = []
  let x = 0
  let z = 0

  const count = Math.ceil(duration / stepSec)
  for (let i = 0; i <= count; i++) {
    const t = Math.min(i * stepSec, duration)
    samples.push({ t, pos: { x, y: 0.015, z } })
    if (i < count) {
      const nextT = Math.min((i + 1) * stepSec, duration)
      const dt = nextT - t
      const midT = (t + nextT) * 0.5
      const inputs = evaluateLessonAtTime(lesson, midT, stance)
      const { velocitySlope } = computeSimulationFrame(inputs)
      x += velocitySlope.x * dt
      z += velocitySlope.z * dt
    }
  }

  return samples
}

/**
 * Translates integrated trajectory samples into a rider-centered coordinate frame
 * (rider at x=0, z=0) at playback time `timeSec`.
 */
export function centerTrajectoryAtTime(
  samples: TrajectorySample[],
  timeSec: number
): Vec3[] {
  if (samples.length === 0) return []
  const duration = samples[samples.length - 1].t
  const clampedT = clamp(timeSec, 0, duration)
  let riderX = samples[samples.length - 1].pos.x
  let riderZ = samples[samples.length - 1].pos.z
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i]
    const b = samples[i + 1]
    if (clampedT >= a.t && clampedT <= b.t) {
      const span = Math.max(1e-6, b.t - a.t)
      const u = (clampedT - a.t) / span
      riderX = lerp(a.pos.x, b.pos.x, u)
      riderZ = lerp(a.pos.z, b.pos.z, u)
      break
    }
  }

  return samples.map(({ pos }) => ({
    x: pos.x - riderX,
    y: 0.015,
    z: pos.z - riderZ,
  }))
}

/**
 * Integrates the qualitative slope velocity across the full lesson timeline
 * and translates points into a rider-centered coordinate frame (rider at x=0, z=0)
 * so the Top View displays the complete traverse/falling-leaf path without leaving frame.
 */
export function computeLessonTrajectoryInSlope(
  lesson: Lesson,
  timeSec: number,
  stance: Stance,
  stepSec = 0.25
): Vec3[] {
  return centerTrajectoryAtTime(integrateLessonTrajectory(lesson, stance, stepSec), timeSec)
}
