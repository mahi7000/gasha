/**
 * Local password strength check (FR-PROT-06). Everything here runs in the browser and
 * the password is never sent, logged or stored. It is an estimate for guidance, not a
 * guarantee: it cannot know whether a password was leaked somewhere else.
 */
export type PasswordLevel = 'weak' | 'fair' | 'good' | 'strong'

export interface PasswordAssessment {
  level: PasswordLevel
  /** 1 to 4, for the strength bar. */
  segments: 1 | 2 | 3 | 4
  common: boolean
}

const COMMON = new Set([
  'password',
  'password1',
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '12345',
  '111111',
  '000000',
  'qwerty',
  'qwerty123',
  'abc123',
  'letmein',
  'welcome',
  'iloveyou',
  'admin',
  '1q2w3e4r',
  'monkey',
  'dragon',
  'football',
  'ethiopia',
  'addisababa',
  'selam',
  'habesha',
  'abebe',
])

/** Size of the alphabet the password seems to draw from. */
function poolSize(password: string): number {
  let pool = 0
  if (/[a-z]/.test(password)) pool += 26
  if (/[A-Z]/.test(password)) pool += 26
  if (/\d/.test(password)) pool += 10
  if (/[^A-Za-z0-9ሀ-፿\s]/.test(password)) pool += 33
  if (/\s/.test(password)) pool += 1
  if (/[ሀ-፿]/.test(password)) pool += 350
  return pool
}

/** Runs like "abc", "1234" or "aaa" add almost no strength, so they are discounted. */
function discountedLength(password: string): number {
  const chars = [...password]
  const unique = new Set(chars).size
  let length = unique + (chars.length - unique) * 0.3
  for (let i = 0; i + 2 < chars.length; i++) {
    const a = chars[i]!.codePointAt(0)!
    const b = chars[i + 1]!.codePointAt(0)!
    const c = chars[i + 2]!.codePointAt(0)!
    if (b - a === 1 && c - b === 1) length -= 1
  }
  return Math.max(length, 0)
}

export function assessPassword(password: string): PasswordAssessment | null {
  if (password.length === 0) return null
  const common = COMMON.has(password.toLowerCase().replace(/\s/g, ''))
  const bits = common ? 0 : discountedLength(password) * Math.log2(Math.max(poolSize(password), 2))
  if (bits < 36) return { level: 'weak', segments: 1, common }
  if (bits < 60) return { level: 'fair', segments: 2, common }
  if (bits < 80) return { level: 'good', segments: 3, common }
  return { level: 'strong', segments: 4, common }
}
