/**
 * The mock server's "database", kept in localStorage so a page reload keeps
 * the demo user signed in (standing in for the real httpOnly refresh cookie).
 * This is NOT how the real app stores sessions.
 */
export interface MockUser {
  id: string
  alias: string | null
  avatarKey: string | null
  phoneVerified: boolean
  language: 'am' | 'en'
  ageConfirmed: boolean
  aiConsent?: boolean
  createdAt?: string
}
interface MockDb {
  users: Record<string, MockUser>
  sessionUserId: string | null
}

const KEY = 'gasha.mock.db'

export function loadDb(): MockDb {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as MockDb
  } catch {
    // fall through to an empty db
  }
  return { users: {}, sessionUserId: null }
}

export function saveDb(db: MockDb) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    // ignore
  }
}

/** Demo one-time code for every sign-in. */
export { DEMO_OTP as MOCK_OTP } from '@/config/demo'
