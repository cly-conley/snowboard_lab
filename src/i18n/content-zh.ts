import type { ComparisonCase } from '../data/comparison-cases'
import type { MotionPreset } from '../data/motion-presets'
import type { FrameWarningCode, SimulationFrame } from '../engine/motion-engine'
import type { FeedbackItem } from '../engine/posture-feedback'
import { formatWarningEn } from '../engine/warning-messages'
import type { Lesson } from '../lessons/lesson-types'
import type { Language } from '../store/language-store'
import { COMPARISON_CASES_ZH } from './cases-zh'
import { LESSONS_ZH } from './lessons'
import { PRESETS_ZH } from './presets-zh'

export { COMPARISON_CASES_ZH, LESSONS_ZH, PRESETS_ZH }

export function localizePreset(preset: MotionPreset, language: Language): MotionPreset {
  if (language !== 'zh-TW') return preset
  const tr = PRESETS_ZH[preset.id]
  if (!tr) return preset
  return { ...preset, name: tr.name, description: tr.description }
}

export function localizeComparisonCase(
  item: ComparisonCase,
  language: Language
): ComparisonCase {
  if (language !== 'zh-TW') return item
  const tr = COMPARISON_CASES_ZH[item.id]
  if (!tr) return item
  return { ...item, ...tr }
}

export function localizeLesson(lesson: Lesson, language: Language): Lesson {
  if (language !== 'zh-TW') return lesson
  const tr = LESSONS_ZH[lesson.id]
  if (!tr) return lesson

  return {
    ...lesson,
    title: tr.title,
    subtitle: tr.subtitle,
    description: tr.description,
    objectives: tr.objectives,
    steps: lesson.steps.map((step) => {
      const sTr = tr.steps[step.id]
      if (!sTr) return step
      return {
        ...step,
        title: sTr.title,
        instructions: sTr.instructions,
        cues: sTr.cues,
      }
    }),
    keyIndicators: tr.keyIndicators,
    mistakes: tr.mistakes,
    checklist: tr.checklist,
  }
}

export function getLocalizedFrameWarnings(
  frame: SimulationFrame,
  language: Language
): string[] {
  const ctx = {
    edgeType: frame.edge.edgeType,
    facing: frame.boardKinematics.effectiveFacing,
  }
  if (language !== 'zh-TW') {
    return frame.warningCodes.map((code) => formatWarningEn(code, ctx))
  }

  const edgeZh = ctx.edgeType === 'toe' ? '腳尖刃' : '腳跟刃'
  const facingZh = ctx.facing === 'downhill' ? '面朝山下' : '面朝山上'
  const zh: Record<FrameWarningCode, string> = {
    'downhill-edge': `目前在${facingZh}時使用了下坡側的「${edgeZh}」— 具有極高的卡刃 (Edge-catch) 風險。`,
    'front-heavy-hips-back': '教學示意不一致：前腳壓力偏高，但髖部卻明顯偏往板尾。',
    'rear-heavy-hips-forward': '教學示意不一致：後腳壓力偏高，但髖部卻明顯偏往板頭。',
    'com-outside-support': '重心投影落出雪板支撐區外（示意平衡風險偏高）。',
    'pose-limited': '髖部偏移已達人體雙腿最大伸展極限並已自動夾限。',
  }

  return frame.warningCodes.map((code) => zh[code])
}

export function localizeFeedbackItems(
  items: FeedbackItem[],
  frame: SimulationFrame,
  language: Language
): FeedbackItem[] {
  if (language !== 'zh-TW') return items

  const { inputs, joints, posture } = frame
  return items.map((item) => {
    switch (item.code) {
      case 'downhill-edge':
        return {
          ...item,
          title: '卡刃風險（Downhill Edge Risk）',
          detail: '你立起了下坡側的板刃。請換邊讓上坡側的板刃吃雪。',
        }
      case 'knees-straight':
        return {
          ...item,
          title: '膝蓋過於伸直（運動站姿不足）',
          detail: `目前平均屈膝角度為 ${((joints.frontKneeFlexion + joints.rearKneeFlexion) / 2).toFixed(0)}°。請保持 20–40° 屈膝，以維持穩定平衡並吸收震動。`,
        }
      case 'backward-torso':
        return {
          ...item,
          title: '上半身過度後仰',
          detail: '軀幹後仰會將重心拉離雪板，容易造成失去平衡或板頭失控。',
        }
      case 'waist-bending':
        return {
          ...item,
          title: '折腰鞠躬（請用屈膝代替彎腰）',
          detail: `軀幹前傾 (${inputs.torsoLean}°) 相對於屈膝幅度過大。請保持上半身直立，靠彎曲膝蓋與腳踝來立刃。`,
        }
      case 'com-outside':
        return {
          ...item,
          title: '重心投影超出雪板支撐區',
          detail: `目前重心投影距離雪板中心 ${Math.round(posture.comDistanceToBoardCenterM * 100)} 公分，超出有效支撐範圍，代表姿勢已失衡或極為極端。`,
        }
      case 'hip-offset':
        return {
          ...item,
          title: '髖部偏離雪板中心',
          detail: `髖部明顯往${inputs.hipForeAft > 0 ? '板頭' : '板尾'}偏移。請確認這是刻意引導方向，而非不自主的重心偏後。`,
        }
      case 'pressure-mismatch':
        return {
          ...item,
          title: '壓力與髖部位置示意不一致',
          detail:
            frame.frontFootPressure > 65
              ? '前腳壓力設定較高，但髖部卻偏往板尾。'
              : '後腳壓力設定較高，但髖部卻偏往板頭。',
        }
      case 'balanced':
        return {
          ...item,
          title: '居中且平衡的運動站姿',
          detail: '雙膝微屈、上半身穩定直立，重心投影良好地落在雪板支撐範圍內。',
        }
    }
  })
}
