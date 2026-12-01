export interface LessonTranslation {
  title: string
  subtitle: string
  description: string
  objectives: string[]
  steps: Record<
    string,
    {
      title: string
      instructions: string[]
      cues: string[]
    }
  >
  keyIndicators: Array<{ label: string; target: string }>
  mistakes: Array<{ mistake: string; correction: string }>
  checklist: string[]
}
