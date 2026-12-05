import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { formatDate, formatNumber } from './format'
import { LANGUAGE_STORAGE_KEY, hasChosenLanguage, i18n, setLanguage } from './index'

const script = resolve(process.cwd(), 'scripts/i18n-check.mjs') // vitest runs from apps/web

function runCheck(dir?: string) {
  try {
    const out = execFileSync('node', dir ? [script, dir] : [script], {
      encoding: 'utf8',
      stdio: 'pipe',
    })
    return { code: 0, out }
  } catch (error) {
    const e = error as { status: number; stderr: string }
    return { code: e.status, out: e.stderr }
  }
}

describe('i18n key check (NFR-LOC-01)', () => {
  it('passes for the real am.json and en.json', () => {
    expect(runCheck().code).toBe(0)
  })

  it('fails when a key is missing in one language', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gasha-i18n-'))
    writeFileSync(join(dir, 'am.json'), JSON.stringify({ a: 'አ', b: 'በ' }))
    writeFileSync(join(dir, 'en.json'), JSON.stringify({ a: 'A' }))
    const result = runCheck(dir)
    expect(result.code).toBe(1)
    expect(result.out).toContain('missing in en.json: b')
  })

  it('fails when interpolation placeholders differ', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gasha-i18n-'))
    writeFileSync(join(dir, 'am.json'), JSON.stringify({ a: '{{x}} ከ {{y}}' }))
    writeFileSync(join(dir, 'en.json'), JSON.stringify({ a: '{{x}} of {{z}}' }))
    const result = runCheck(dir)
    expect(result.code).toBe(1)
    expect(result.out).toContain('placeholder mismatch: a')
  })
})

describe('language switching', () => {
  it('sets html lang, keeps dir ltr, and remembers the choice', async () => {
    await setLanguage('am')
    expect(document.documentElement.lang).toBe('am')
    expect(document.documentElement.dir).toBe('ltr')
    expect(i18n.t('nav.home')).toBe('መነሻ')
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('am')

    await setLanguage('en')
    expect(document.documentElement.lang).toBe('en')
    expect(i18n.t('nav.home')).toBe('Home')
  })

  it('treats "never chosen" differently from "chose Amharic"', async () => {
    expect(hasChosenLanguage()).toBe(false)
    await setLanguage('am')
    expect(hasChosenLanguage()).toBe(true)
  })

  it('ignores a stored value that is not a supported language', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr')
    expect(hasChosenLanguage()).toBe(false)
  })

  it('interpolates values', () => {
    expect(i18n.t('ui.stepper.label', { current: 2, total: 6 })).toBe('Step 2 of 6')
  })
})

describe('formatting', () => {
  it('formats numbers and dates for both locales', () => {
    expect(formatNumber(12345.5, 'en')).toBe('12,345.5')
    expect(formatNumber(12345, 'am')).toMatch(/12.?345/)
    expect(
      formatDate(new Date('2026-12-05T00:00:00Z'), 'en', { dateStyle: 'medium', timeZone: 'UTC' }),
    ).toBe('Dec 5, 2026')
    expect(
      formatDate(new Date('2026-12-05T00:00:00Z'), 'am', { dateStyle: 'medium', timeZone: 'UTC' }),
    ).toMatch(/2026/)
  })
})
