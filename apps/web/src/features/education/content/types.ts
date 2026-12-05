import type { LessonId } from '../catalog'

export interface QuizQuestion {
  question: string
  /** Three options. Which one is right is in the catalog, so it is the same in every language. */
  options: readonly [string, string, string]
  /** One sentence on why, shown after answering. */
  why: string
}

export interface LessonText {
  title: string
  summary: string
  /** Short text cards, read one at a time (FR-EDU-02). */
  cards: readonly string[]
  quiz: readonly QuizQuestion[]
  /** The "what to do" summary at the end (FR-EDU-03). */
  todo: readonly string[]
}

/** A full record, so a lesson missing in either language will not compile. */
export type LessonContent = Record<LessonId, LessonText>
