import { basicStanceZh } from './basic-stance.zh'
import { cTurnZh } from './c-turn.zh'
import { heelEdgeZh } from './heel-edge.zh'
import { heelFallingLeafZh } from './heel-falling-leaf.zh'
import { jTurnZh } from './j-turn.zh'
import { sTurnZh } from './s-turn.zh'
import { toeEdgeZh } from './toe-edge.zh'
import { toeFallingLeafZh } from './toe-falling-leaf.zh'
import type { LessonTranslation } from './types'

export type { LessonTranslation }

export const LESSONS_ZH: Record<string, LessonTranslation> = {
  'basic-stance': basicStanceZh,
  'heel-edge': heelEdgeZh,
  'toe-edge': toeEdgeZh,
  'heel-falling-leaf': heelFallingLeafZh,
  'toe-falling-leaf': toeFallingLeafZh,
  'j-turn': jTurnZh,
  'c-turn': cTurnZh,
  's-turn': sTurnZh,
}
