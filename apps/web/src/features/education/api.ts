import { api } from '@/lib/api/client'
import { progressSchema } from './schemas'

const enc = encodeURIComponent

export const educationApi = {
  progress: () => api('/lessons/progress', { schema: progressSchema }),

  complete: (lessonId: string, score: number) =>
    api(`/lessons/${enc(lessonId)}/progress`, {
      method: 'POST',
      body: { completed: true, score },
      schema: progressSchema,
    }),

  bookmark: (lessonId: string, bookmarked: boolean) =>
    api(`/lessons/${enc(lessonId)}/bookmark`, {
      method: 'POST',
      body: { bookmarked },
      schema: progressSchema,
    }),
}
