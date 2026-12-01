import type { EdgeType, RiderFacing } from './coordinate-system'
import type { FrameWarningCode } from './motion-engine'

export interface WarningMessageContext {
  edgeType: EdgeType
  facing: RiderFacing
}

/**
 * Canonical English (default-language) text for structured warning codes.
 * Engine results carry codes only; UI/i18n layers call this for English output.
 */
export function formatWarningEn(code: FrameWarningCode, ctx: WarningMessageContext): string {
  switch (code) {
    case 'downhill-edge':
      return `Downhill (${ctx.edgeType}) edge engaged while facing ${ctx.facing} — high edge-catch risk.`
    case 'front-heavy-hips-back':
      return 'Illustrative mismatch: front pressure is high while hips are shifted toward the tail.'
    case 'rear-heavy-hips-forward':
      return 'Illustrative mismatch: rear pressure is high while hips are shifted toward the nose.'
    case 'com-outside-support':
      return 'COM projection is outside the snowboard support zone (illustrative balance risk).'
    case 'pose-limited':
      return 'Hip offset reached maximum anatomical leg reach and was clamped.'
  }
}
