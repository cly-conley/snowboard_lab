import { clamp } from './coordinate-system'

export type PressureHintCode = 'front-heavy-hips-back' | 'rear-heavy-hips-forward'

export interface PressureEvaluation {
  frontFootPressure: number
  rearFootPressure: number
  frontColor: string
  rearColor: string
  frontIntensity: number
  rearIntensity: number
  hintCode: PressureHintCode | null
  consistencyHint: string | null
}

/**
 * Linearly interpolate between blue (low pressure) -> neutral -> orange (high pressure).
 * Blue:   #2F80ED (47, 128, 237)
 * Mid:    #6E859E (110, 133, 158)
 * Orange: #F2994A (242, 153, 74)
 */
export function pressurePercentToColor(percent: number): string {
  const t = clamp(percent, 0, 100) / 100
  let r: number
  let g: number
  let b: number

  if (t <= 0.5) {
    const k = t * 2
    r = Math.round(47 + (110 - 47) * k)
    g = Math.round(128 + (133 - 128) * k)
    b = Math.round(237 + (158 - 237) * k)
  } else {
    const k = (t - 0.5) * 2
    r = Math.round(110 + (242 - 110) * k)
    g = Math.round(133 + (153 - 133) * k)
    b = Math.round(158 + (74 - 158) * k)
  }

  return `rgb(${r}, ${g}, ${b})`
}

/**
 * Evaluate front/rear foot pressure as an explicit instructional variable.
 * Always sums to 100%. Does NOT compute actual snow-contact forces.
 */
export function evaluatePressure(
  frontFootPressureInput: number,
  hipForeAft: number
): PressureEvaluation {
  const frontFootPressure = Math.round(clamp(frontFootPressureInput, 0, 100))
  const rearFootPressure = 100 - frontFootPressure

  let hintCode: PressureHintCode | null = null
  let consistencyHint: string | null = null
  if (frontFootPressure >= 72 && hipForeAft <= -0.35) {
    hintCode = 'front-heavy-hips-back'
    consistencyHint =
      'Illustrative mismatch: front pressure is high while hips are shifted toward the tail.'
  } else if (frontFootPressure <= 28 && hipForeAft >= 0.35) {
    hintCode = 'rear-heavy-hips-forward'
    consistencyHint =
      'Illustrative mismatch: rear pressure is high while hips are shifted toward the nose.'
  }

  return {
    frontFootPressure,
    rearFootPressure,
    frontColor: pressurePercentToColor(frontFootPressure),
    rearColor: pressurePercentToColor(rearFootPressure),
    frontIntensity: frontFootPressure / 100,
    rearIntensity: rearFootPressure / 100,
    hintCode,
    consistencyHint,
  }
}
