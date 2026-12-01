import { useMemo } from 'react'
import { ControlsPanel } from '../components/controls/ControlsPanel'
import { ReadoutPanel } from '../components/controls/ReadoutPanel'
import { SimulatorLayout } from '../components/simulator/SimulatorLayout'
import { useIsDesktop } from '../hooks/useIsDesktop'
import { ThreeScene } from '../components/simulator/ThreeScene'
import { ViewSelector } from '../components/simulator/ViewSelector'
import { MOTION_PRESETS } from '../data/motion-presets'
import { computeSimulationFrame } from '../engine/motion-engine'
import { evaluatePostureFeedback } from '../engine/posture-feedback'
import { localizeFeedbackItems, localizePreset } from '../i18n/content-zh'
import { useI18n } from '../store/language-store'
import { useSimulationStore } from '../store/simulation-store'
import styles from './PracticeLab.module.css'

export function PracticeLab() {
  const inputs = useSimulationStore((s) => s.inputs)
  const cameraView = useSimulationStore((s) => s.cameraView)
  const mobileSingleView = useSimulationStore((s) => s.mobileSingleView)
  const activePresetId = useSimulationStore((s) => s.activePresetId)

  const setInput = useSimulationStore((s) => s.setInput)
  const setInputs = useSimulationStore((s) => s.setInputs)
  const setEdgeType = useSimulationStore((s) => s.setEdgeType)
  const setFacing = useSimulationStore((s) => s.setFacing)
  const setStance = useSimulationStore((s) => s.setStance)
  const setCameraView = useSimulationStore((s) => s.setCameraView)
  const reset = useSimulationStore((s) => s.reset)
  const { language, t } = useI18n()

  const isDesktop = useIsDesktop()
  const frame = useMemo(() => computeSimulationFrame(inputs), [inputs])
  const feedback = useMemo(
    () => localizeFeedbackItems(evaluatePostureFeedback(frame), frame, language),
    [frame, language]
  )

  return (
    <div className={styles.page}>
      <div className={styles.presetsRibbon} aria-label={t.practice.ribbonAria}>
        <div className={styles.ribbonTitle}>
          <span>{t.practice.ribbonTitle}</span>
          <span className="badge badge-neutral">{t.practice.ribbonBadge}</span>
        </div>
        <div className={styles.ribbonButtons}>
          {MOTION_PRESETS.map((rawPreset) => {
            const preset = localizePreset(rawPreset, language)
            const active = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                className={active ? styles.ribbonBtnActive : styles.ribbonBtn}
                onClick={() => setInputs(rawPreset.inputs, rawPreset.id)}
                title={preset.description}
              >
                {preset.name}
              </button>
            )
          })}
          <button type="button" className={styles.ribbonReset} onClick={reset}>
            {t.practice.resetDefault}
          </button>
        </div>
      </div>

      <SimulatorLayout
        isDesktop={isDesktop}
        header={
          <>
            <div>
              <h1 className={styles.title}>{t.practice.title}</h1>
              <p className={styles.subtitle}>{t.practice.subtitle}</p>
            </div>
            <ViewSelector
              cameraView={cameraView}
              mobileSingleView={mobileSingleView}
              isDesktop={isDesktop}
              onChange={setCameraView}
            />
          </>
        }
        viewport={
          <>
            <ThreeScene
              frame={frame}
              cameraView={cameraView}
              mobileSingleView={mobileSingleView}
              isDesktop={isDesktop}
              onSelectSingleView={(v) => setCameraView(v)}
            />
            <section className={styles.feedbackCard} aria-label={t.practice.feedbackAria}>
              <div className={styles.feedbackHeader}>
                <h2>{t.practice.feedbackTitle}</h2>
                <span className="badge badge-blue">{t.practice.feedbackBadge}</span>
              </div>
              <div className={styles.feedbackList}>
                {feedback.map((item) => (
                  <div
                    key={item.title}
                    className={
                      item.level === 'good'
                        ? styles.fbGood
                        : item.level === 'warn'
                          ? styles.fbWarn
                          : styles.fbInfo
                    }
                  >
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        }
        controls={
          <>
            <ControlsPanel
              inputs={inputs}
              frame={frame}
              activePresetId={activePresetId}
              onSetInput={setInput}
              onSetEdgeType={setEdgeType}
              onSetFacing={setFacing}
              onSetStance={setStance}
              onApplyPreset={(p) => setInputs(p.inputs, p.id)}
              onReset={reset}
            />
            <ReadoutPanel frame={frame} />
          </>
        }
      />
    </div>
  )
}
