/** Feed filters (FR-DIM-05). Labels are in the i18n files under dimtsachin.* */
export const CATEGORIES = ['harassment', 'impersonation', 'blackmail', 'platform', 'other'] as const
export type Category = (typeof CATEGORIES)[number]

/** What kind of campaign it is (campaign flow, step 1). */
export const CAMPAIGN_TYPES = ['individual', 'pattern', 'platform'] as const
export type CampaignType = (typeof CAMPAIGN_TYPES)[number]

export const SORTS = ['trending', 'new', 'supported'] as const
export type Sort = (typeof SORTS)[number]

/** The state machine in SRS 7.2. "hidden" is set by moderators and is never shown to the public. */
export const CAMPAIGN_STATUSES = [
  'draft',
  'pending_review',
  'needs_changes',
  'rejected',
  'active',
  'escalated',
  'responded',
  'resolved',
  'closed',
  'withdrawn',
  'hidden',
] as const
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number]

/** Statuses where a campaign is public and can be voted on. */
export const PUBLIC_STATUSES: readonly CampaignStatus[] = [
  'active',
  'escalated',
  'responded',
  'resolved',
]

/** Vote totals that get a highlight (FR-DIM-09). */
export const MILESTONES = [100, 500, 1000, 5000, 10000] as const

/** The highest milestone a total has reached, or null. */
export const reachedMilestone = (count: number): number | null =>
  [...MILESTONES].reverse().find((milestone) => count >= milestone) ?? null

/** The next milestone to aim for, or null once the last one is passed. */
export const nextMilestone = (count: number): number | null =>
  MILESTONES.find((milestone) => count < milestone) ?? null

export const FLAG_REASONS = ['false', 'identifies', 'harmful', 'spam'] as const
export type FlagReason = (typeof FLAG_REASONS)[number]

/** Kinds of personal detail the Redaction Assistant looks for (FR-DIM-02). */
export const PII_KINDS = ['name', 'phone', 'email', 'handle', 'address', 'workplace', 'id'] as const
export type PiiKind = (typeof PII_KINDS)[number]

export const TITLE_LIMIT = 120
export const BODY_LIMIT = 2000
export const TARGET_LIMIT = 100
export const MAX_CAMPAIGN_IMAGES = 3
