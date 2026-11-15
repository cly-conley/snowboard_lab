import type { Lesson } from '../../lessons/lesson-types'
import { useI18n } from '../../store/language-store'
import { useProgressStore } from '../../store/progress-store'
import styles from './LessonContent.module.css'

interface LessonContentProps {
  lesson: Lesson
  activeStepIndex: number
  onSelectStep: (startTime: number) => void
}

export function LessonContent({
  lesson,
  activeStepIndex,
  onSelectStep,
}: LessonContentProps) {
  const completedChecklist = useProgressStore((s) => s.completedChecklist)
  const toggleChecklistItem = useProgressStore((s) => s.toggleChecklistItem)
  const { t } = useI18n()

  const checkedItems = completedChecklist[lesson.id] ?? []

  return (
    <div className={styles.panel}>
      <div className={styles.block}>
        <h2 className={styles.heading}>{t.lessons.objectivesTitle}</h2>
        <ul className={styles.list}>
          {lesson.objectives.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      <div className={styles.block}>
        <h2 className={styles.heading}>{t.lessons.stepsTitle}</h2>
        <div className={styles.stepsList}>
          {lesson.steps.map((step, idx) => {
            const active = idx === activeStepIndex
            return (
              <div
                key={step.id}
                className={active ? styles.stepCardActive : styles.stepCard}
                onClick={() => onSelectStep(step.start)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectStep(step.start)
                  }
                }}
              >
                <div className={styles.stepHeader}>
                  <strong>{step.title}</strong>
                  <span className="mono">
                    {step.start.toFixed(1)}–{step.end.toFixed(1)}s
                  </span>
                </div>
                <ul className={styles.stepTextList}>
                  {step.instructions.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <div className={styles.cuesRow}>
                  {step.cues.map((cue) => (
                    <span key={cue} className="badge badge-blue">
                      {cue}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className={styles.block}>
        <h2 className={styles.heading}>{t.lessons.keyIndicatorsTitle}</h2>
        <dl className={styles.indicators}>
          {lesson.keyIndicators.map((ind) => (
            <div key={ind.label} className={styles.indicatorRow}>
              <dt>{ind.label}</dt>
              <dd>{ind.target}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.block}>
        <h2 className={styles.heading}>{t.lessons.mistakesTitle}</h2>
        <div className={styles.mistakesList}>
          {lesson.mistakes.map((m) => (
            <div key={m.mistake} className={styles.mistakeItem}>
              <p className={styles.mistakeText}>
                <strong>{t.lessons.mistakePrefix}</strong> {m.mistake}
              </p>
              <p className={styles.correctionText}>
                <strong>{t.lessons.fixPrefix}</strong> {m.correction}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.block}>
        <h2 className={styles.heading}>{t.lessons.checklistTitle}</h2>
        <div className={styles.checklist}>
          {lesson.checklist.map((item, idx) => {
            const itemId = `${lesson.id}-check-${idx}`
            const checked = checkedItems.includes(itemId)
            return (
              <label key={itemId} className={styles.checkItem}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChecklistItem(lesson.id, itemId)}
                />
                <span>{item}</span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )
}
