import type { Language } from '@/i18n'
import type { LessonContent } from './types'

/** Lessons are long, so each language is its own chunk, fetched when the first lesson screen opens. */
export async function loadLessons(language: Language): Promise<LessonContent> {
  return language === 'am'
    ? (await import('./lessons.am')).lessons
    : (await import('./lessons.en')).lessons
}
