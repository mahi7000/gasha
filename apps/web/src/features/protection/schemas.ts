import { z } from 'zod'

export const checkupSchema = z.object({
  /** Ids of finished items, for example "facebook.twoFactor". */
  done: z.array(z.string()),
  /** 0 to 100, worked out from finished items (FR-PROT-03). */
  score: z.number(),
  total: z.number(),
  /** The most useful item still to do, or null when everything is done. */
  nextItemId: z.string().nullable(),
})
export type Checkup = z.infer<typeof checkupSchema>

/** Reason codes the checker can return. Each has a sentence in the i18n files. */
export const LINK_REASON_CODES = [
  'lookalike',
  'shortener',
  'suspicious_tld',
  'ip_host',
  'no_https',
  'at_sign',
  'many_subdomains',
  'punycode',
  'risky_words',
] as const
export type LinkReasonCode = (typeof LINK_REASON_CODES)[number]
export const isLinkReason = (code: string): code is LinkReasonCode =>
  (LINK_REASON_CODES as readonly string[]).includes(code)

export const linkVerdictSchema = z.object({
  verdict: z.enum(['safe', 'suspicious', 'dangerous']),
  /** Machine codes; each one has a plain-language sentence in the i18n files. */
  reasons: z.array(z.string()),
  host: z.string(),
  /** Where a shortened link leads, when the service could expand it. */
  expandedUrl: z.string().nullable(),
})
export type LinkVerdict = z.infer<typeof linkVerdictSchema>
