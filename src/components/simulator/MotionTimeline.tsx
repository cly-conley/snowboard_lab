import type { LessonStep } from '../../lessons/lesson-types'
import { useI18n } from '../../store/language-store'
import styles from './MotionTimeline.module.css'

interface MotionTimelineProps {
  isPlaying: boolean
  speed: 0.25 | 0.5 | 1
  time: number
  duration: number
  steps: LessonStep[]
  activeStepIndex: number
  onTogglePlay: () => void
  onRestart: () => void
  onStepPrev: () => void
  onStepNext: () => void
  onChangeSpeed: (speed: 0.25 | 0.5 | 1) => void
  onScrub: (time: number) => void
  onSelectStep: (stepStartTime: number) => void
}

const SPEEDS: Array<0.25 | 0.5 | 1> = [0.25, 0.5, 1]

export function MotionTimeline({
  isPlaying,
  speed,
  time,
  duration,
  steps,
  activeStepIndex,
  onTogglePlay,
  onRestart,
  onStepPrev,
  onStepNext,
  onChangeSpeed,
  onScrub,
  onSelectStep,
}: MotionTimelineProps) {
  const { t } = useI18n()

  return (
    <div className={styles.timeline} data-testid="motion-timeline">
      <div className={styles.controlsRow}>
        <div className={styles.transport}>
          <button
            type="button"
            className={styles.playBtn}
            onClick={onTogglePlay}
            aria-label={isPlaying ? t.lessons.timeline.pauseAria : t.lessons.timeline.playAria}
          >
            {isPlaying ? t.lessons.timeline.pause : t.lessons.timeline.play}
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onRestart}
            title={t.lessons.timeline.restartTitle}
          >
            {t.lessons.timeline.restart}
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onStepPrev}
            title={t.lessons.timeline.prevTitle}
            aria-label={t.lessons.timeline.prevAria}
          >
            {t.lessons.timeline.prev}
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onStepNext}
            title={t.lessons.timeline.nextTitle}
            aria-label={t.lessons.timeline.nextAria}
          >
            {t.lessons.timeline.next}
          </button>
        </div>

        <div className={styles.speedRow} role="group" aria-label={t.lessons.timeline.speedAria}>
          <span className={styles.speedLabel}>{t.lessons.timeline.speedLabel}</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              className={speed === s ? styles.speedBtnActive : styles.speedBtn}
              aria-pressed={speed === s}
              onClick={() => onChangeSpeed(s)}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className={styles.scrubberRow}>
        <label htmlFor="lesson-scrubber" className="sr-only">
          {t.lessons.timeline.scrubberLabel}
        </label>
        <input
          id="lesson-scrubber"
          type="range"
          min={0}
          max={duration}
          step={0.05}
          value={time}
          onChange={(e) => onScrub(Number(e.target.value))}
          className={styles.scrubber}
        />
        <span className={`${styles.timeReadout} mono`}>
          {time.toFixed(1)}s / {duration.toFixed(1)}s
        </span>
      </div>

      <div className={styles.stepsRow} role="group" aria-label={t.lessons.timeline.stepsAria}>
        {steps.map((step, idx) => {
          const active = idx === activeStepIndex
          return (
            <button
              key={step.id}
              type="button"
              className={active ? styles.stepChipActive : styles.stepChip}
              aria-pressed={active}
              onClick={() => onSelectStep(step.start)}
            >
              {step.title}
            </button>
          )
        })}
      </div>
    </div>
  )
}
