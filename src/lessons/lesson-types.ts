import type { SimulationInputs } from '../engine/coordinate-system'

export interface Keyframe {
  /** Time in seconds from lesson start */
  t: number
  inputs: Partial<SimulationInputs>
  easing?: 'linear' | 'smooth'
}

export interface LessonStep {
  id: string
  title: string
  start: number
  end: number
  instructions: string[]
  cues: string[]
}

export interface LessonIndicator {
  label: string
  target: string
}

export interface LessonMistake {
  mistake: string
  correction: string
}

export type LessonLevel = 'beginner' | 'intermediate'

export interface Lesson {
  id: string
  number: number
  level: LessonLevel
  title: string
  priority?: boolean
  subtitle: string
  description: string
  focus: string[]
  objectives: string[]
  steps: LessonStep[]
  keyIndicators: LessonIndicator[]
  mistakes: LessonMistake[]
  checklist: string[]
  animation: {
    duration: number
    loop: boolean
    keyframes: Keyframe[]
  }
}
