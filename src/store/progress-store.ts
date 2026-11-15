import { create } from 'zustand'

const STORAGE_KEY = 'snowboard_lab_progress_v1'

export interface LessonProgressRecord {
  completedChecklist: Record<string, string[]>
  visitedLessons: string[]
}

function loadInitialProgress(): LessonProgressRecord {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { completedChecklist: {}, visitedLessons: [] }
    }
    const parsed = JSON.parse(raw) as Partial<LessonProgressRecord>
    return {
      completedChecklist: parsed.completedChecklist ?? {},
      visitedLessons: parsed.visitedLessons ?? [],
    }
  } catch {
    return { completedChecklist: {}, visitedLessons: [] }
  }
}

function saveProgress(record: LessonProgressRecord): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

interface ProgressStoreState extends LessonProgressRecord {
  toggleChecklistItem: (lessonId: string, itemId: string) => void
  markLessonVisited: (lessonId: string) => void
  resetProgress: () => void
}

export const useProgressStore = create<ProgressStoreState>((set) => ({
  ...loadInitialProgress(),

  toggleChecklistItem: (lessonId, itemId) =>
    set((state) => {
      const existing = state.completedChecklist[lessonId] ?? []
      const nextList = existing.includes(itemId)
        ? existing.filter((id) => id !== itemId)
        : [...existing, itemId]
      const next: LessonProgressRecord = {
        completedChecklist: {
          ...state.completedChecklist,
          [lessonId]: nextList,
        },
        visitedLessons: state.visitedLessons,
      }
      saveProgress(next)
      return next
    }),

  markLessonVisited: (lessonId) =>
    set((state) => {
      if (state.visitedLessons.includes(lessonId)) return state
      const next: LessonProgressRecord = {
        completedChecklist: state.completedChecklist,
        visitedLessons: [...state.visitedLessons, lessonId],
      }
      saveProgress(next)
      return next
    }),

  resetProgress: () => {
    const empty: LessonProgressRecord = { completedChecklist: {}, visitedLessons: [] }
    saveProgress(empty)
    set(empty)
  },
}))
