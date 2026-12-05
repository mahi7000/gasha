import { delay, http, HttpResponse } from 'msw'
import { fail, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import { defaultPreferences } from './schemas'
import type { AppNotification, NotificationPreferences, NotificationType } from './schemas'

const LIST = 'notifications.list'
const PREFS = 'notifications.prefs'
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

/** Called by other mock handlers when something happens that deserves an update. */
export function addNotification(
  userId: string,
  type: NotificationType,
  payload: AppNotification['payload'],
) {
  const store = mockData(userId)
  const list = store.get<AppNotification[]>(LIST, [])
  store.set(LIST, [
    {
      id: crypto.randomUUID().slice(0, 8),
      type,
      payload,
      readAt: null,
      createdAt: new Date().toISOString(),
    },
    ...list,
  ])
}

function listFor(userId: string): AppNotification[] {
  const store = mockData(userId)
  const existing = store.get<AppNotification[] | null>(LIST, null)
  if (existing) return existing
  // First visit: a couple of example updates so the inbox is not empty.
  const seeded: AppNotification[] = [
    {
      id: 'seed-tip',
      type: 'tip',
      payload: { topic: 'links' },
      readAt: null,
      createdAt: minutesAgo(90),
    },
    {
      id: 'seed-dir',
      type: 'directory_update',
      payload: {},
      readAt: null,
      createdAt: minutesAgo(60 * 26),
    },
  ]
  store.set(LIST, seeded)
  return seeded
}

export const notificationHandlers = [
  http.get('*/v1/notifications', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(250)
    return HttpResponse.json(listFor(user.id))
  }),

  http.post('*/v1/notifications/read-all', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const now = new Date().toISOString()
    mockData(user.id).set(
      LIST,
      listFor(user.id).map((item) => ({ ...item, readAt: item.readAt ?? now })),
    )
    return HttpResponse.json({ ok: true })
  }),

  http.post('*/v1/notifications/:id/read', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const now = new Date().toISOString()
    mockData(user.id).set(
      LIST,
      listFor(user.id).map((item) =>
        item.id === params.id ? { ...item, readAt: item.readAt ?? now } : item,
      ),
    )
    return HttpResponse.json({ ok: true })
  }),

  http.get('*/v1/notifications/preferences', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    return HttpResponse.json(
      mockData(user.id).get<NotificationPreferences>(PREFS, defaultPreferences()),
    )
  }),

  http.put('*/v1/notifications/preferences', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const next = (await request.json()) as NotificationPreferences
    mockData(user.id).set(PREFS, next)
    return HttpResponse.json(next)
  }),

  http.post('*/v1/push/subscribe', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    await delay(200)
    return HttpResponse.json({ ok: true })
  }),

  http.delete('*/v1/push/subscribe', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    return HttpResponse.json({ ok: true })
  }),
]
