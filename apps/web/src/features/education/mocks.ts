import { delay, http, HttpResponse } from 'msw'
import { fail, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import { findLesson } from './catalog'
import type { Progress } from './schemas'

const COLLECTION = 'lessons.progress'
const empty: Progress = { completed: [], bookmarks: [], scores: {} }

export const educationHandlers = [
  http.get('*/v1/lessons/progress', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(250)
    return HttpResponse.json(mockData(user.id).get<Progress>(COLLECTION, empty))
  }),

  http.post('*/v1/lessons/:id/progress', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const id = String(params.id)
    if (!findLesson(id)) return fail(404, 'not_found')
    const { score } = (await request.json()) as { score?: number }
    const store = mockData(user.id)
    const current = store.get<Progress>(COLLECTION, empty)
    const next: Progress = {
      ...current,
      completed: current.completed.includes(id) ? current.completed : [...current.completed, id],
      scores: { ...current.scores, [id]: Number(score ?? 0) },
    }
    store.set(COLLECTION, next)
    await delay(200)
    return HttpResponse.json(next)
  }),

  http.post('*/v1/lessons/:id/bookmark', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const id = String(params.id)
    if (!findLesson(id)) return fail(404, 'not_found')
    const { bookmarked } = (await request.json()) as { bookmarked?: boolean }
    const store = mockData(user.id)
    const current = store.get<Progress>(COLLECTION, empty)
    const next: Progress = {
      ...current,
      bookmarks: bookmarked
        ? [...new Set([...current.bookmarks, id])]
        : current.bookmarks.filter((item) => item !== id),
    }
    store.set(COLLECTION, next)
    await delay(150)
    return HttpResponse.json(next)
  }),
]
