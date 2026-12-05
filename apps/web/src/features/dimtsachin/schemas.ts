import { z } from 'zod'
import { CAMPAIGN_STATUSES, CAMPAIGN_TYPES, CATEGORIES, PII_KINDS } from './constants'

/** A text that may exist in Amharic, English or both (title_am / title_en in the data model). */
export const bilingualSchema = z.object({ am: z.string().nullable(), en: z.string().nullable() })
export type Bilingual = z.infer<typeof bilingualSchema>

/** The text in the person's language, or the other one when only that exists. */
export function pickText(text: Bilingual, language: 'am' | 'en'): string {
  return text[language] ?? text[language === 'am' ? 'en' : 'am'] ?? ''
}

export const campaignSummarySchema = z.object({
  id: z.string(),
  category: z.enum(CATEGORIES),
  type: z.enum(CAMPAIGN_TYPES),
  title: bilingualSchema,
  voteCount: z.number(),
  status: z.enum(CAMPAIGN_STATUSES),
  publishedAt: z.string().nullable(),
  hasMedia: z.boolean(),
  /** True for the made-up campaigns used while there is no real data. */
  demo: z.boolean(),
})
export type CampaignSummary = z.infer<typeof campaignSummarySchema>

export const updateSchema = z.object({
  id: z.string(),
  authorRole: z.enum(['institution', 'moderator', 'creator', 'system']),
  body: z.string(),
  createdAt: z.string(),
})

export const campaignSchema = campaignSummarySchema.extend({
  body: bilingualSchema,
  targetInstitution: z.string().nullable(),
  /** Redacted pictures only (FR-DIM-01). */
  media: z.array(z.object({ id: z.string(), url: z.string() })),
  updates: z.array(updateSchema),
  /** Whether this person has voted. Votes are anonymous to everyone else. */
  myVote: z.boolean(),
  isMine: z.boolean(),
  /** The alias shown, or null for an anonymous campaign. */
  creatorLabel: z.string().nullable(),
  /** The moderator's reason, shown only to the creator. */
  moderationReason: z.string().nullable(),
})
export type Campaign = z.infer<typeof campaignSchema>

export const feedPageSchema = z.object({
  items: z.array(campaignSummarySchema),
  /** Cursor for the next page, or null at the end (cursor paging, plan 3.9.7). */
  nextCursor: z.string().nullable(),
})

export const voteResultSchema = z.object({ voted: z.boolean(), voteCount: z.number() })

export const petitionSchema = z.object({
  id: z.string(),
  title: bilingualSchema,
  body: bilingualSchema,
  goal: z.number(),
  count: z.number(),
  deadline: z.string(),
  targetInstitution: z.string(),
  status: z.enum(['active', 'closed']),
  signed: z.boolean(),
  response: z.object({ body: z.string(), createdAt: z.string() }).nullable(),
  demo: z.boolean(),
})
export type Petition = z.infer<typeof petitionSchema>

export const signResultSchema = z.object({ signed: z.boolean(), count: z.number() })

export const rewriteSchema = z.object({ suggestion: z.string(), changed: z.boolean() })

/** One personal detail the assistant found. The text itself is read from the source with start and end. */
export const piiSpanSchema = z.object({
  id: z.string(),
  start: z.number(),
  end: z.number(),
  kind: z.enum(PII_KINDS),
})
export type PiiSpan = z.infer<typeof piiSpanSchema>

export const redactionSchema = z.object({
  title: z.array(piiSpanSchema),
  body: z.array(piiSpanSchema),
})
