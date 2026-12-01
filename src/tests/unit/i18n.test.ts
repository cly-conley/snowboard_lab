import { beforeEach, describe, expect, it } from 'vitest'
import { COMPARISON_CASES } from '../../data/comparison-cases'
import { MOTION_PRESETS } from '../../data/motion-presets'
import { computeSimulationFrame } from '../../engine/motion-engine'
import { evaluatePostureFeedback } from '../../engine/posture-feedback'
import {
  HOME_MODULES_ZH,
  UI_STRINGS,
} from '../../i18n/ui'
import {
  COMPARISON_CASES_ZH,
  LESSONS_ZH,
  PRESETS_ZH,
  getLocalizedFrameWarnings,
  localizeComparisonCase,
  localizeFeedbackItems,
  localizeLesson,
  localizePreset,
} from '../../i18n/content-zh'
import { LESSONS } from '../../lessons/lesson-registry'
import { useLanguageStore } from '../../store/language-store'
import { DEFAULT_SIMULATION_INPUTS } from '../../store/simulation-store'

describe('i18n Traditional Chinese translation coverage', () => {
  beforeEach(() => {
    useLanguageStore.getState().setLanguage('en')
  })

  it('toggles language store, updates document lang, and persists to localStorage', () => {
    expect(useLanguageStore.getState().language).toBe('en')
    useLanguageStore.getState().setLanguage('zh-TW')
    expect(useLanguageStore.getState().language).toBe('zh-TW')
    expect(document.documentElement.lang).toBe('zh-Hant')
    expect(window.localStorage.getItem('snowboard_lab_lang_v1')).toBe('zh-TW')
    useLanguageStore.getState().toggleLanguage()
    expect(useLanguageStore.getState().language).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('covers all UI sections, presets, comparison cases, and lessons in zh-TW', () => {
    expect(Object.keys(UI_STRINGS['zh-TW'])).toEqual(Object.keys(UI_STRINGS.en))
    expect(Object.keys(UI_STRINGS['zh-TW'].home)).toEqual(Object.keys(UI_STRINGS.en.home))
    expect(Object.keys(UI_STRINGS['zh-TW'].lessons)).toEqual(Object.keys(UI_STRINGS.en.lessons))
    expect(UI_STRINGS['zh-TW'].lessons.levelBeginner).not.toBe(UI_STRINGS.en.lessons.levelBeginner)
    expect(UI_STRINGS['zh-TW'].lessons.levelIntermediate).not.toBe(
      UI_STRINGS.en.lessons.levelIntermediate
    )

    expect(Object.keys(HOME_MODULES_ZH)).toHaveLength(8)
    expect(HOME_MODULES_ZH['basic-turns']).toBeUndefined()

    for (const preset of MOTION_PRESETS) {
      expect(PRESETS_ZH[preset.id]).toBeDefined()
      const zh = localizePreset(preset, 'zh-TW')
      expect(zh.name).not.toBe(preset.name)
      expect(zh.description).not.toBe(preset.description)
    }

    for (const item of COMPARISON_CASES) {
      expect(COMPARISON_CASES_ZH[item.id]).toBeDefined()
      const zh = localizeComparisonCase(item, 'zh-TW')
      expect(zh.title).not.toBe(item.title)
      expect(zh.problemExplanation).not.toBe(item.problemExplanation)
    }

    for (const lesson of LESSONS) {
      expect(LESSONS_ZH[lesson.id]).toBeDefined()
      expect(HOME_MODULES_ZH[lesson.id]).toBeDefined()
      expect(HOME_MODULES_ZH[lesson.id].title).not.toBe(lesson.title)
      expect(HOME_MODULES_ZH[lesson.id].summary).not.toBe(lesson.subtitle)
      expect(HOME_MODULES_ZH[lesson.id].focus.length).toBeGreaterThan(0)

      const zh = localizeLesson(lesson, 'zh-TW')
      expect(zh.title).not.toBe(lesson.title)
      expect(zh.steps.length).toBe(lesson.steps.length)
      for (let i = 0; i < lesson.steps.length; i++) {
        expect(zh.steps[i].title).not.toBe(lesson.steps[i].title)
      }
    }
  })

  it('produces Traditional Chinese qualitative posture feedback and warning codes', () => {
    const frame = computeSimulationFrame(DEFAULT_SIMULATION_INPUTS)
    const rawFeedback = evaluatePostureFeedback(frame)
    expect(rawFeedback[0].code).toBe('balanced')

    const feedback = localizeFeedbackItems(rawFeedback, frame, 'zh-TW')
    expect(feedback.length).toBeGreaterThan(0)
    expect(feedback[0].title).toContain('平衡')

    const edgeCatchFrame = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      facing: 'downhill',
      edgeType: 'toe',
      edgeAngle: 18,
    })
    expect(edgeCatchFrame.warningCodes).toContain('downhill-edge')
    const enWarnings = getLocalizedFrameWarnings(edgeCatchFrame, 'en')
    const expectedEn = 'Downhill (toe) edge engaged while facing downhill — high edge-catch risk.'
    expect(enWarnings).toContain(expectedEn)
    const edgeFeedback = evaluatePostureFeedback(edgeCatchFrame).find((f) => f.code === 'downhill-edge')
    expect(edgeFeedback?.detail).toBe(expectedEn)
    const zhWarnings = getLocalizedFrameWarnings(edgeCatchFrame, 'zh-TW')
    expect(zhWarnings.some((w) => w.includes('卡刃'))).toBe(true)
  })
})
