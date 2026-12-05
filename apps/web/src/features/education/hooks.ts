import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { isLanguage } from '@/i18n'
import type { Language } from '@/i18n'
import { optimistic } from '@/lib/optimistic'
import { educationApi } from './api'
import { loadLessons } from './content'
import type { Progress } from './schemas'

export const educationKeys = {
  progress: ['education', 'progress'] as const,
}

export const useProgress = () =>
  useQuery({ queryKey: educationKeys.progress, queryFn: educationApi.progress })

/** Marks a lesson done at once and rolls back if the request fails (plan 2.1.3). */
export function useCompleteLesson() {
  const client = useQueryClient()
  const update = optimistic<Progress, { lessonId: string; score: number }>(
    client,
    educationKeys.progress,
    (cache, { lessonId, score }) =>
      cache
        ? {
            ...cache,
            completed: cache.completed.includes(lessonId)
              ? cache.completed
              : [...cache.completed, lessonId],
            scores: { ...cache.scores, [lessonId]: score },
          }
        : cache,
  )
  return useMutation({
    mutationFn: ({ lessonId, score }: { lessonId: string; score: number }) =>
      educationApi.complete(lessonId, score),
    ...update,
  })
}

export function useToggleBookmark() {
  const client = useQueryClient()
  const update = optimistic<Progress, { lessonId: string; bookmarked: boolean }>(
    client,
    educationKeys.progress,
    (cache, { lessonId, bookmarked }) =>
      cache
        ? {
            ...cache,
            bookmarks: bookmarked
              ? [...new Set([...cache.bookmarks, lessonId])]
              : cache.bookmarks.filter((id) => id !== lessonId),
          }
        : cache,
  )
  return useMutation({
    mutationFn: ({ lessonId, bookmarked }: { lessonId: string; bookmarked: boolean }) =>
      educationApi.bookmark(lessonId, bookmarked),
    ...update,
  })
}

/** Lesson text for the current language, loaded on demand and then kept (it is also cached for offline use). */
export function useLessonContent() {
  const { i18n } = useTranslation()
  const language: Language = isLanguage(i18n.language) ? i18n.language : 'am'
  return useQuery({
    queryKey: ['content', 'lessons', language],
    queryFn: () => loadLessons(language),
    staleTime: Infinity,
  })
}
