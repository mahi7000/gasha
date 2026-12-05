import { HttpResponse } from 'msw'
import { loadDb } from './db'
import type { MockUser } from './db'

/** `{ error: { code } }` in the same shape the real API will use. */
export const fail = (status: number, code: string) =>
  HttpResponse.json({ error: { code, message: 'mock' } }, { status })

/**
 * How long a new account waits before voting or signing. The real rule is 24 hours
 * (FR-DIM-14); the demo uses 90 seconds so a test account is not locked out for a day.
 */
export const COOLDOWN_MS = 90_000

/** What the app is allowed to know about a user. The age flag stays on the "server". */
export function publicUser(user: MockUser) {
  const { ageConfirmed, createdAt, ...rest } = user
  void ageConfirmed
  const until = createdAt ? new Date(createdAt).getTime() + COOLDOWN_MS : 0
  return { ...rest, cooldownUntil: until > Date.now() ? new Date(until).toISOString() : null }
}

/** The signed-in mock user, from the bearer token, or null. */
export function userFromAuth(request: Request): MockUser | null {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  if (!token?.startsWith('mock.')) return null
  return loadDb().users[token.slice(5)] ?? null
}
