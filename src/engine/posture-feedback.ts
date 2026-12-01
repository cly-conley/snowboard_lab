import type { SimulationFrame } from './motion-engine'
import { formatWarningEn } from './warning-messages'

export type FeedbackCode =
  | 'downhill-edge'
  | 'knees-straight'
  | 'backward-torso'
  | 'waist-bending'
  | 'com-outside'
  | 'hip-offset'
  | 'pressure-mismatch'
  | 'balanced'

export interface FeedbackItem {
  code: FeedbackCode
  level: 'good' | 'warn' | 'info'
  title: string
  detail: string
}

/**
 * Qualitative educational posture & balance feedback for Practice Lab.
 * Clearly illustrative—not an automated biomechanical grading system.
 * Pure engine logic with zero UI/i18n dependencies.
 */
export function evaluatePostureFeedback(frame: SimulationFrame): FeedbackItem[] {
  const items: FeedbackItem[] = []
  const { inputs, joints, posture, edge, pressure } = frame

  if (edge.warningCode === 'downhill-edge') {
    items.push({
      code: 'downhill-edge',
      level: 'warn',
      title: 'Downhill Edge Engaged',
      detail: formatWarningEn('downhill-edge', { edgeType: edge.edgeType, facing: inputs.facing }),
    })
  }

  if (joints.frontKneeFlexion < 18 || joints.rearKneeFlexion < 18) {
    items.push({
      code: 'knees-straight',
      level: 'warn',
      title: 'Knees Nearly Straight',
      detail: 'Increase knee flexion to lower your COM and improve shock absorption.',
    })
  }

  if (inputs.torsoLean < -12) {
    items.push({
      code: 'backward-torso',
      level: 'warn',
      title: 'Backward Torso Lean',
      detail: 'Torso is leaning back toward the heel edge; bring chest more upright over the board.',
    })
  } else if (inputs.torsoLean > 22 && joints.frontKneeFlexion < 28) {
    items.push({
      code: 'waist-bending',
      level: 'warn',
      title: 'Excessive Waist Bending',
      detail: 'Chest is hinged sharply forward with straighter legs. Bend knees instead of waist.',
    })
  }

  if (!posture.isComOverSupport) {
    const cm = Math.round(posture.comDistanceToBoardCenterM * 100)
    items.push({
      code: 'com-outside',
      level: 'warn',
      title: 'COM Outside Support Zone',
      detail: `COM projection is ${cm} cm from center, beyond the support rectangle.`,
    })
  }

  if (Math.abs(inputs.hipForeAft) > 0.55) {
    items.push({
      code: 'hip-offset',
      level: 'info',
      title: 'Strong Fore/Aft Hip Offset',
      detail: `Hips are shifted noticeably toward the ${inputs.hipForeAft > 0 ? 'nose' : 'tail'}.`,
    })
  }

  if (pressure.hintCode) {
    items.push({
      code: 'pressure-mismatch',
      level: 'info',
      title: 'Pressure vs. Hip Alignment',
      detail: formatWarningEn(pressure.hintCode, { edgeType: edge.edgeType, facing: inputs.facing }),
    })
  }

  if (items.length === 0) {
    items.push({
      code: 'balanced',
      level: 'good',
      title: 'Balanced Athletic Posture',
      detail:
        'Knees are flexed, COM projection sits inside the support zone, and edge control looks steady.',
    })
  }

  return items
}
