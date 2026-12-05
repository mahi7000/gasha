import { delay, http, HttpResponse } from 'msw'
import { loadDb, MOCK_OTP, saveDb } from '@/mocks/db'
import type { MockUser } from '@/mocks/db'
import { fail, publicUser, userFromAuth } from '@/mocks/helpers'

export const authHandlers = [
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
        createdAt: new Date().toISOString(),
      }
      db.users[created.id] = created
      user = created
    }
    db.sessionUserId = user.id
    saveDb(db)
    return HttpResponse.json({ accessToken: `mock.${user.id}`, user: publicUser(user), isNewUser })
  }),

  // Verifying a phone number on an account that signed up with email (FR-DIM-14).
  http.post('*/v1/auth/phone/request', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const { phone } = (await request.json()) as { phone?: string }
    if (!phone) return fail(400, 'invalid_identifier')
    await delay(400)
    return HttpResponse.json({ resendAfterSeconds: 30 })
  }),

  http.post('*/v1/auth/phone/verify', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const { code } = (await request.json()) as { phone?: string; code?: string }
    if (code !== MOCK_OTP) return fail(400, 'otp_invalid')
    const db = loadDb()
    const updated = { ...user, phoneVerified: true }
    db.users[user.id] = updated
    saveDb(db)
    await delay(400)
    return HttpResponse.json(publicUser(updated))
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
]
