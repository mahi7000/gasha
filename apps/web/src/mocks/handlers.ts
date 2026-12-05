import { delay, http, HttpResponse } from 'msw'
import { loadDb, MOCK_OTP, saveDb } from './db'
import type { MockUser } from './db'

const fail = (status: number, code: string) =>
  HttpResponse.json({ error: { code, message: 'mock' } }, { status })

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const publicUser = ({ ageConfirmed: _age, ...user }: MockUser) => user

function userFromAuth(request: Request): MockUser | null {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  if (!token?.startsWith('mock.')) return null
  return loadDb().users[token.slice(5)] ?? null
}

export const handlers = [
  http.post('*/v1/auth/otp/request', async ({ request }) => {
    await delay(400)
    const body = (await request.json()) as { channel?: string; identifier?: string }
    if (!body.identifier) return fail(400, 'invalid_identifier')
    return HttpResponse.json({ resendAfterSeconds: 30 })
  }),

  http.post('*/v1/auth/otp/verify', async ({ request }) => {
    await delay(400)
    const body = (await request.json()) as {
      channel: 'phone' | 'email'
      identifier: string
      code: string
      ageConfirmed?: boolean
    }
    if (body.code !== MOCK_OTP) return fail(400, 'otp_invalid')
    const db = loadDb()
    let user = Object.values(db.users).find(
      (u) => (u as MockUser & { key?: string }).key === body.identifier,
    )
    const isNewUser = !user
    if (!user) {
      const created: MockUser & { key: string } = {
        id: crypto.randomUUID(),
        key: body.identifier,
        alias: null,
        avatarKey: null,
        phoneVerified: body.channel === 'phone',
        language: 'am',
        ageConfirmed: Boolean(body.ageConfirmed),
      }
      db.users[created.id] = created
      user = created
    }
    db.sessionUserId = user.id
    saveDb(db)
    return HttpResponse.json({ accessToken: `mock.${user.id}`, user: publicUser(user), isNewUser })
  }),

  http.post('*/v1/auth/refresh', async () => {
    const db = loadDb()
    const user = db.sessionUserId ? db.users[db.sessionUserId] : undefined
    if (!user) return fail(401, 'unauthenticated')
    return HttpResponse.json({ accessToken: `mock.${user.id}`, user: publicUser(user) })
  }),

  http.post('*/v1/auth/logout', async () => {
    const db = loadDb()
    db.sessionUserId = null
    saveDb(db)
    return new HttpResponse(null, { status: 204 })
  }),

  http.patch('*/v1/me', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const patch = (await request.json()) as Partial<MockUser>
    const db = loadDb()
    const updated = { ...user, ...patch, id: user.id }
    db.users[user.id] = updated
    saveDb(db)
    return HttpResponse.json(publicUser(updated))
  }),

  // Home data for the skeleton demo (plan 1.14). Real content arrives in Phase 2.
  http.get('*/v1/home', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    await delay(700)
    return HttpResponse.json({
      safetyScore: 40,
      nextStep: { id: 'enable2fa' },
      tip: { id: ['links', 'privacy', 'evidence'][new Date().getDate() % 3] },
      featuredCampaign: null,
    })
  }),
]
