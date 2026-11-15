import type { Lesson } from './lesson-types'
import { basicStanceLesson } from './lessons/basic-stance'
import { heelEdgeLesson } from './lessons/heel-edge'
import { heelFallingLeafLesson } from './lessons/heel-falling-leaf'
import { toeEdgeLesson } from './lessons/toe-edge'
import { toeFallingLeafLesson } from './lessons/toe-falling-leaf'

export const LESSONS: Lesson[] = [
  basicStanceLesson,
  heelEdgeLesson,
  toeEdgeLesson,
  heelFallingLeafLesson,
  toeFallingLeafLesson,
]

export function getLessonById(id: string | undefined): Lesson {
  return LESSONS.find((l) => l.id === id) ?? heelFallingLeafLesson
}
