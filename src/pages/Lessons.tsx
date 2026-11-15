import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ReadoutPanel } from '../components/controls/ReadoutPanel'
import { LessonContent } from '../components/lessons/LessonContent'
import { MotionTimeline } from '../components/simulator/MotionTimeline'
import { SimulatorLayout, useIsDesktop } from '../components/simulator/SimulatorLayout'
import { ThreeScene } from '../components/simulator/ThreeScene'
import { ViewSelector } from '../components/simulator/ViewSelector'
import { computeSimulationFrame } from '../engine/motion-engine'
import { localizeLesson } from '../i18n/content-zh'
import { LESSONS, getLessonById } from '../lessons/lesson-registry'
import {
  advancePlaybackTime,
  computeLessonTrajectoryInSlope,
  evaluateLessonAtTime,
  getActiveLessonStep,
  getNextStepStart,
  getPrevStepStart,
} from '../lessons/timeline'
import { useI18n } from '../store/language-store'
import { useProgressStore } from '../store/progress-store'
import { useSimulationStore } from '../store/simulation-store'
import styles from './Lessons.module.css'

export function Lessons() {
  const { lessonId } = useParams()
  const rawLesson = getLessonById(lessonId)
  const { language, t } = useI18n()
  const lesson = useMemo(() => localizeLesson(rawLesson, language), [rawLesson, language])

  const stance = useSimulationStore((s) => s.inputs.stance)
  const cameraView = useSimulationStore((s) => s.cameraView)
  const mobileSingleView = useSimulationStore((s) => s.mobileSingleView)
  const setCameraView = useSimulationStore((s) => s.setCameraView)
  const markLessonVisited = useProgressStore((s) => s.markLessonVisited)

  const isDesktop = useIsDesktop()

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState<0.25 | 0.5 | 1>(() => (prefersReducedMotion ? 0.5 : 1))
  const [time, setTime] = useState(0)

  const timeRef = useRef(time)
  useEffect(() => {
    timeRef.current = time
  }, [time])

  // Reset timeline when switching lessons & record visit
  useEffect(() => {
    setIsPlaying(false)
    setTime(0)
    timeRef.current = 0
    markLessonVisited(lesson.id)
  }, [lesson.id, markLessonVisited])

  // Deterministic requestAnimationFrame playback loop
  useEffect(() => {
    if (!isPlaying) return
    let rafId = 0
    let lastTs = performance.now()

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.1)
      lastTs = now
      const { nextTime, reachedEnd } = advancePlaybackTime(
        timeRef.current,
        dt,
        speed,
        lesson.animation.duration,
        lesson.animation.loop
      )
      timeRef.current = nextTime
      setTime(nextTime)
      if (reachedEnd) {
        setIsPlaying(false)
        return
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isPlaying, speed, lesson.animation.duration, lesson.animation.loop])

  const lessonInputs = useMemo(
    () => evaluateLessonAtTime(lesson, time, stance),
    [lesson, time, stance]
  )

  const baseFrame = useMemo(() => computeSimulationFrame(lessonInputs), [lessonInputs])
  const lessonTrajectory = useMemo(
    () => computeLessonTrajectoryInSlope(lesson, time, stance),
    [lesson, time, stance]
  )
  const frame = useMemo(
    () => ({ ...baseFrame, trajectorySlope: lessonTrajectory }),
    [baseFrame, lessonTrajectory]
  )
  const { index: activeStepIndex } = useMemo(
    () => getActiveLessonStep(lesson, time),
    [lesson, time]
  )

  const handleRestart = () => {
    setTime(0)
    timeRef.current = 0
  }

  const handleScrub = (nextT: number) => {
    setIsPlaying(false)
    setTime(nextT)
    timeRef.current = nextT
  }

  const handleSelectStep = (startT: number) => {
    setIsPlaying(false)
    setTime(startT)
    timeRef.current = startT
  }

  return (
    <div className={styles.page}>
      <nav className={styles.lessonTabs} aria-label={t.lessons.selectorAria}>
        {LESSONS.map((rawL) => {
          const l = localizeLesson(rawL, language)
          const active = l.id === lesson.id
          return (
            <Link
              key={l.id}
              to={`/lessons/${l.id}`}
              className={active ? styles.lessonTabActive : styles.lessonTab}
            >
              <span className={styles.lessonNum}>
                {`${t.lessons.tabPrefix}${l.number}${t.lessons.tabSuffix}`}
              </span>
              <span>{l.title}</span>
              {l.priority && <span className="badge badge-orange">{t.lessons.priorityBadge}</span>}
            </Link>
          )
        })}
      </nav>

      <SimulatorLayout
        isDesktop={isDesktop}
        header={
          <>
            <div>
              <h1 className={styles.title}>
                {t.lessons.headingPrefix} {lesson.number}: {lesson.title}
              </h1>
              <p className={styles.subtitle}>{lesson.description}</p>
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
          <ThreeScene
            frame={frame}
            cameraView={cameraView}
            mobileSingleView={mobileSingleView}
            isDesktop={isDesktop}
            isPlaying={isPlaying}
            onSelectSingleView={(v) => setCameraView(v)}
          />
        }
        timeline={
          <MotionTimeline
            isPlaying={isPlaying}
            speed={speed}
            time={time}
            duration={lesson.animation.duration}
            steps={lesson.steps}
            activeStepIndex={activeStepIndex}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onRestart={handleRestart}
            onStepPrev={() => handleSelectStep(getPrevStepStart(lesson, time))}
            onStepNext={() => handleSelectStep(getNextStepStart(lesson, time))}
            onChangeSpeed={setSpeed}
            onScrub={handleScrub}
            onSelectStep={handleSelectStep}
          />
        }
        controls={
          <>
            <LessonContent
              lesson={lesson}
              activeStepIndex={activeStepIndex}
              onSelectStep={handleSelectStep}
            />
            <ReadoutPanel frame={frame} />
          </>
        }
      />
    </div>
  )
}
