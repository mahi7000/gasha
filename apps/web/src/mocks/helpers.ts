import { HttpResponse } from 'msw'
import { loadDb } from './db'
import type { MockUser } from './db'

/** `{ error: { code } }` in the same shape the real API will use. */
export const fail = (status: number, code: string) =>
  HttpResponse.json({ error: { code, message: 'mock' } }, { status })

// The age flag stays on the "server".
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const publicUser = ({ ageConfirmed: _age, ...user }: MockUser) => user

/** The signed-in mock user, from the bearer token, or null. */
export function userFromAuth(request: Request): MockUser | null {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  if (!token?.startsWith('mock.')) return null
  return loadDb().users[token.slice(5)] ?? null
}
