import type { LinkVerdict } from './schemas'

/**
 * Stand-in for the server-side Link & Scam Checker (FR-PROT-04). The real one expands
 * shortened links, checks blocklists and domain age. This demo version only looks at
 * the shape of the address, so it can miss dangerous links and must never be treated
 * as proof that a link is safe.
 */

const SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'shorturl.at',
  'rb.gy',
  'ow.ly',
  'buff.ly',
])

const RISKY_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'loan',
  'work',
  'gq',
  'tk',
  'ml',
  'cf',
  'ga',
  'zip',
  'mov',
  'icu',
  'buzz',
  'rest',
])

const BRANDS: Array<{ word: string; official: string[] }> = [
  { word: 'facebook', official: ['facebook.com', 'fb.com', 'fb.me', 'fb.watch'] },
  { word: 'instagram', official: ['instagram.com'] },
  { word: 'whatsapp', official: ['whatsapp.com', 'whatsapp.net', 'wa.me'] },
  { word: 'telegram', official: ['telegram.org', 'telegram.me', 't.me'] },
  { word: 'tiktok', official: ['tiktok.com'] },
  { word: 'google', official: ['google.com', 'gmail.com', 'goo.gl'] },
  { word: 'paypal', official: ['paypal.com'] },
]

const RISKY_WORDS =
  /(login|log-in|signin|verify|verification|secure|account|prize|winner|claim|gift|bonus|free|otp|password|urgent)/i
const LOOKALIKE_DIGITS: Record<string, string> = {
  '0': 'o',
  '1': 'l',
  '3': 'e',
  '4': 'a',
  '5': 's',
}
const SECOND_LEVEL = new Set(['com', 'co', 'org', 'gov', 'edu', 'net'])

function registrableDomain(host: string): string {
  const labels = host.split('.')
  const takeThree =
    labels.length >= 3 && labels.at(-1)?.length === 2 && SECOND_LEVEL.has(labels.at(-2) ?? '')
  return labels.slice(takeThree ? -3 : -2).join('.')
}

export class InvalidLinkError extends Error {}

export function assessLink(input: string): LinkVerdict {
  const raw = input.trim()
  if (!raw || raw.length > 2048 || /\s/.test(raw)) throw new InvalidLinkError()
  let url: URL
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    throw new InvalidLinkError()
  }
  if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) throw new InvalidLinkError()

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  const domain = registrableDomain(host)
  const tld = host.split('.').at(-1) ?? ''
  const reasons: string[] = []

  // Digits swapped for letters ("faceb00k") are read as letters before comparing with brand names.
  const letters = host.replace(/[0-9]/g, (digit) => LOOKALIKE_DIGITS[digit] ?? digit)
  const impersonates = BRANDS.some(
    ({ word, official }) =>
      letters.replace(/[-.]/g, '').includes(word) && !official.includes(domain),
  )

  if (impersonates) reasons.push('lookalike')
  if (SHORTENERS.has(domain)) reasons.push('shortener')
  if (RISKY_TLDS.has(tld)) reasons.push('suspicious_tld')
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) reasons.push('ip_host')
  if (url.protocol === 'http:') reasons.push('no_https')
  if (raw.includes('@')) reasons.push('at_sign')
  if (host.split('.').length >= 5) reasons.push('many_subdomains')
  if (host.includes('xn--')) reasons.push('punycode')
  if (RISKY_WORDS.test(host + url.pathname)) reasons.push('risky_words')

  const dangerous = reasons.includes('lookalike') || reasons.length >= 3
  return {
    verdict: dangerous ? 'dangerous' : reasons.length > 0 ? 'suspicious' : 'safe',
    reasons,
    host,
    // The demo cannot follow a short link, and says so.
    expandedUrl: null,
  }
}
