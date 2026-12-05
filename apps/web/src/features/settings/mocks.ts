import { delay, http, HttpResponse } from 'msw'
import { loadDb, saveDb } from '@/mocks/db'
import { fail, publicUser, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'

interface StoredSession {
  id: string
  device: string
  lastActive: string
  current: boolean
}

function deviceLabel(): string {
  const ua = navigator.userAgent
  const system = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad/i.test(ua)
      ? 'iPhone'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /Mac/i.test(ua)
          ? 'Mac'
          : 'a computer'
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Firefox\//.test(ua)
      ? 'Firefox'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Browser'
  return `${browser} on ${system}`
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

/** First time sessions are asked for, the demo gets this device plus two others, so revoking can be tried. */
function sessionsFor(userId: string): StoredSession[] {
  const store = mockData(userId)
  const existing = store.get<StoredSession[] | null>('sessions', null)
  if (existing) return existing
  const seeded: StoredSession[] = [
    { id: 'this', device: deviceLabel(), lastActive: new Date().toISOString(), current: true },
    {
      id: 'demo-android',
      device: 'Chrome on Android (demo)',
      lastActive: ago(60 * 5),
      current: false,
    },
    {
      id: 'demo-iphone',
      device: 'Safari on iPhone (demo)',
      lastActive: ago(60 * 52),
      current: false,
    },
  ]
  store.set('sessions', seeded)
  return seeded
}

export const settingsHandlers = [
  http.get('*/v1/sessions', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(250)
    return HttpResponse.json(sessionsFor(user.id))
  }),

  http.delete('*/v1/sessions/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const sessions = sessionsFor(user.id)
    mockData(user.id).set(
      'sessions',
      sessions.filter((item) => item.id !== params.id || item.current),
    )
    await delay(200)
    return HttpResponse.json({ ok: true })
  }),

  // Sign out of every device, this one included.
  http.delete('*/v1/sessions', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    mockData(user.id).set('sessions', [])
    await delay(250)
    return HttpResponse.json({ ok: true })
  }),

  http.get('*/v1/me/export', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const store = mockData(user.id)
    await delay(500)
    return HttpResponse.json({
      exportedAt: new Date().toISOString(),
      profile: publicUser(user),
      reports: store.get('reports', []),
      evidence: store.get<Array<Record<string, unknown>>>('evidence', []).map((item) => {
        const copy = { ...item }
        delete copy.uploaded
        return copy
      }),
      securityCheckup: store.get('checkup.done', []),
      lessons: store.get('lessons.progress', {}),
      note: 'Evidence files themselves are not included in this export; they can be downloaded from the Vault.',
    })
  }),

  http.delete('*/v1/me', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const db = loadDb()
    delete db.users[user.id]
    db.sessionUserId = null
    saveDb(db)
    try {
      window.localStorage.removeItem(`gasha.mock.data.${user.id}`)
    } catch {
      // nothing to remove
    }
    await delay(500)
    return HttpResponse.json({ ok: true })
  }),
]
