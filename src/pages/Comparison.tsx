import { useEffect, useMemo, useState } from 'react'
import { ThreeScene, type ComparisonPaneConfig } from '../components/simulator/ThreeScene'
import { COMPARISON_CASES } from '../data/comparison-cases'
import { clamp, type SingleCameraView } from '../engine/coordinate-system'
import { computeSimulationFrame } from '../engine/motion-engine'
import { localizeComparisonCase } from '../i18n/content-zh'
import { useI18n } from '../store/language-store'
import { useSimulationStore } from '../store/simulation-store'
import styles from './Comparison.module.css'

type CompareMode = 'side-by-side' | 'toggle' | 'ghost'

export function Comparison() {
  const stance = useSimulationStore((s) => s.inputs.stance)
  const { language, t } = useI18n()

  const [caseId, setCaseId] = useState(COMPARISON_CASES[0].id)
  const [cameraView, setCameraView] = useState<SingleCameraView>(COMPARISON_CASES[0].recommendedView)
  const [compareMode, setCompareMode] = useState<CompareMode>('side-by-side')
  const [showingIncorrect, setShowingIncorrect] = useState(true)
  const [animateShift, setAnimateShift] = useState(false)
  const [animTime, setAnimTime] = useState(0)

  const activeCase = useMemo(() => {
    const found = COMPARISON_CASES.find((c) => c.id === caseId) ?? COMPARISON_CASES[0]
    return localizeComparisonCase(found, language)
  }, [caseId, language])

  const handleSelectCase = (nextId: string) => {
    const nextCase = COMPARISON_CASES.find((c) => c.id === nextId) ?? COMPARISON_CASES[0]
    setCaseId(nextCase.id)
    setCameraView(nextCase.recommendedView)
    setAnimateShift(false)
    setAnimTime(0)
  }

  useEffect(() => {
    if (!animateShift || !activeCase.animatedIncorrectKeyframes) return
    let rafId = 0
    let last = performance.now()
    const duration = 2.8

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      setAnimTime((prev) => (prev + dt) % duration)
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [animateShift, activeCase])

  const correctFrame = useMemo(
    () => computeSimulationFrame({ ...activeCase.correctInputs, stance }),
    [activeCase, stance]
  )

  const incorrectInputs = useMemo(() => {
    const base = { ...activeCase.incorrectInputs, stance }
    const kfs = activeCase.animatedIncorrectKeyframes
    if (!kfs || !animateShift) return base

    const t = animTime % 2.8
    const first = t < 1.4 ? kfs[0] : kfs[1]
    const second = t < 1.4 ? kfs[1] : kfs[2]
    const u = clamp((t - first.t) / Math.max(second.t - first.t, 0.01), 0, 1)
    return {
      ...base,
      frontFootPressure: Math.round(
        first.frontFootPressure + (second.frontFootPressure - first.frontFootPressure) * u
      ),
      hipForeAft: first.hipForeAft + (second.hipForeAft - first.hipForeAft) * u,
    }
  }, [activeCase, stance, animateShift, animTime])

  const incorrectFrame = useMemo(() => computeSimulationFrame(incorrectInputs), [incorrectInputs])

  const comOffsetDiffCm =
    Math.round(incorrectFrame.posture.comDistanceToBoardCenterM * 100) -
    Math.round(correctFrame.posture.comDistanceToBoardCenterM * 100)

  const viewSubtitle =
    language === 'zh-TW'
      ? `${t.comparison.cameras[cameraView]}${t.comparison.viewSuffix}`
      : `${cameraView.toUpperCase()} ${t.comparison.viewSuffix}`

  const sideBySidePanes: ComparisonPaneConfig[] = useMemo(
    () => [
      {
        id: 'correct',
        view: cameraView,
        title: activeCase.correctLabel,
        subtitle: viewSubtitle,
        badgeText: t.comparison.badgeCorrect,
        badgeTone: 'good',
        frame: correctFrame,
      },
      {
        id: 'incorrect',
        view: cameraView,
        title: activeCase.incorrectLabel,
        subtitle: viewSubtitle,
        badgeText: t.comparison.badgeError,
        badgeTone: 'orange',
        frame: incorrectFrame,
      },
    ],
    [cameraView, activeCase, correctFrame, incorrectFrame, viewSubtitle, t]
  )

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{t.comparison.title}</h1>
          <p className={styles.subtitle}>{t.comparison.subtitle}</p>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.segGroup} role="group" aria-label={t.comparison.cameraAria}>
            {(['front', 'side', 'top'] as const).map((v) => (
              <button
                key={v}
                type="button"
                className={cameraView === v ? styles.segActive : styles.segBtn}
                aria-pressed={cameraView === v}
                onClick={() => setCameraView(v)}
              >
                {t.comparison.cameras[v]}
              </button>
            ))}
          </div>

          <div className={styles.segGroup} role="group" aria-label={t.comparison.modeAria}>
            {(
              [
                { id: 'side-by-side', label: t.comparison.modes.sideBySide },
                { id: 'toggle', label: t.comparison.modes.toggle },
                { id: 'ghost', label: t.comparison.modes.ghost },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                className={compareMode === m.id ? styles.segActive : styles.segBtn}
                aria-pressed={compareMode === m.id}
                onClick={() => setCompareMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <nav className={styles.caseTabs} aria-label={t.comparison.examplesAria}>
        {COMPARISON_CASES.map((rawC) => {
          const c = localizeComparisonCase(rawC, language)
          return (
            <button
              key={c.id}
              type="button"
              className={c.id === activeCase.id ? styles.caseTabActive : styles.caseTab}
              aria-pressed={c.id === activeCase.id}
              onClick={() => handleSelectCase(c.id)}
            >
              {c.title}
            </button>
          )
        })}
      </nav>

      {activeCase.animatedIncorrectKeyframes && (
        <div className={styles.clipBanner}>
          <span>{t.comparison.clipBannerText}</span>
          <button
            type="button"
            className={styles.clipBtn}
            onClick={() => setAnimateShift((p) => !p)}
          >
            {animateShift ? t.comparison.pauseClip : t.comparison.playClip}
          </button>
        </div>
      )}

      {compareMode === 'side-by-side' && (
        <ThreeScene
          frame={correctFrame}
          cameraView={cameraView}
          mobileSingleView={cameraView}
          isDesktop
          isPlaying={animateShift}
          comparisonPanes={sideBySidePanes}
        />
      )}

      {compareMode === 'toggle' && (
        <section className={styles.paneCard}>
          <div className={styles.toggleHeader}>
            <div className={styles.toggleMeta}>
              <span className={showingIncorrect ? 'badge badge-orange' : 'badge badge-good'}>
                {showingIncorrect ? t.comparison.badgeError : t.comparison.badgeCorrect}
              </span>
              <strong>
                {showingIncorrect ? activeCase.incorrectLabel : activeCase.correctLabel}
              </strong>
            </div>
            <div className={styles.segGroup} role="group" aria-label={t.comparison.postureSwitchAria}>
              <button
                type="button"
                className={!showingIncorrect ? styles.segActive : styles.segBtn}
                onClick={() => setShowingIncorrect(false)}
              >
                {t.comparison.showCorrect}
              </button>
              <button
                type="button"
                className={showingIncorrect ? styles.segActive : styles.segBtn}
                onClick={() => setShowingIncorrect(true)}
              >
                {t.comparison.showIncorrect}
              </button>
            </div>
          </div>
          <ThreeScene
            frame={showingIncorrect ? incorrectFrame : correctFrame}
            cameraView={cameraView}
            mobileSingleView={cameraView}
            isDesktop={false}
            isPlaying={animateShift && showingIncorrect}
          />
        </section>
      )}

      {compareMode === 'ghost' && (
        <section className={styles.paneCard}>
          <div className={styles.paneHeaderWarn}>
            <span className="badge badge-blue">{t.comparison.modes.ghost}</span>
            <strong>
              {activeCase.incorrectLabel} {t.comparison.ghostVsConnector} {activeCase.correctLabel}
            </strong>
          </div>
          <ThreeScene
            frame={incorrectFrame}
            ghostFrame={correctFrame}
            cameraView={cameraView}
            mobileSingleView={cameraView}
            isDesktop={false}
            isPlaying={animateShift}
          />
        </section>
      )}

      <div className={styles.detailsGrid}>
        <section className={styles.infoCard}>
          <h2 className={styles.cardHeading}>{t.comparison.tableTitle}</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t.comparison.colMetric}</th>
                <th>{t.comparison.colCorrect}</th>
                <th>{t.comparison.colIncorrect}</th>
              </tr>
            </thead>
            <tbody className="mono">
              <tr>
                <td>{t.comparison.rowComOffset}</td>
                <td>{Math.round(correctFrame.posture.comDistanceToBoardCenterM * 100)} cm</td>
                <td>
                  {Math.round(incorrectFrame.posture.comDistanceToBoardCenterM * 100)} cm (
                  {comOffsetDiffCm >= 0 ? `+${comOffsetDiffCm}` : comOffsetDiffCm} cm)
                </td>
              </tr>
              <tr>
                <td>{t.comparison.rowComInZone}</td>
                <td>{correctFrame.posture.isComOverSupport ? t.comparison.yes : t.comparison.no}</td>
                <td>
                  {incorrectFrame.posture.isComOverSupport ? t.comparison.yes : t.comparison.outside}
                </td>
              </tr>
              <tr>
                <td>{t.comparison.rowKneeFlex}</td>
                <td>
                  {correctFrame.joints.frontKneeFlexion}° / {correctFrame.joints.rearKneeFlexion}°
                </td>
                <td>
                  {incorrectFrame.joints.frontKneeFlexion}° /{' '}
                  {incorrectFrame.joints.rearKneeFlexion}°
                </td>
              </tr>
              <tr>
                <td>{t.comparison.rowAnkleFlex}</td>
                <td>
                  {correctFrame.joints.frontAnkleFlexion}° / {correctFrame.joints.rearAnkleFlexion}°
                </td>
                <td>
                  {incorrectFrame.joints.frontAnkleFlexion}° /{' '}
                  {incorrectFrame.joints.rearAnkleFlexion}°
                </td>
              </tr>
              <tr>
                <td>{t.comparison.rowTorsoLean}</td>
                <td>{correctFrame.joints.torsoLean}°</td>
                <td>{incorrectFrame.joints.torsoLean}°</td>
              </tr>
              <tr>
                <td>{t.comparison.rowPressure}</td>
                <td>
                  {correctFrame.frontFootPressure}% / {correctFrame.rearFootPressure}%
                </td>
                <td>
                  {incorrectFrame.frontFootPressure}% / {incorrectFrame.rearFootPressure}%
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className={styles.infoCard}>
          <h2 className={styles.cardHeading}>{t.comparison.explainHeading}</h2>
          <div className={styles.explainBlock}>
            <span className="badge badge-orange">{t.comparison.problemBadge}</span>
            <p>{activeCase.problemExplanation}</p>
          </div>
          <div className={styles.explainBlock}>
            <span className="badge badge-good">{t.comparison.correctionBadge}</span>
            <p>{activeCase.suggestedCorrection}</p>
          </div>
        </section>
      </div>
    </div>
  )
}
