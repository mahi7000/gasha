import { z } from 'zod'

/** What a person might need. Used for filters and for "Help me choose" (FR-SUP-05/06). */
export const NEEDS = [
  'legal',
  'counselling',
  'shelter',
  'police',
  'hotline',
  'digital',
  'medical',
] as const
export type Need = (typeof NEEDS)[number]

export const ORG_TYPES = [
  'legal_aid',
  'counselling',
  'shelter',
  'hotline',
  'police_cyber',
  'regulator',
  'womens_assoc',
  'platform',
  'clinic',
] as const

export const CITIES = [
  'addis_ababa',
  'adama',
  'hawassa',
  'bahir_dar',
  'mekelle',
  'dire_dawa',
] as const
export type City = (typeof CITIES)[number]

export const SUPPORT_LANGUAGES = ['am', 'en', 'om', 'ti'] as const
export type SupportLanguage = (typeof SUPPORT_LANGUAGES)[number]

/** Entries older than this are flagged for re-verification (FR-SUP-03). */
export const STALE_AFTER_DAYS = 183

export const organisationSchema = z.object({
  id: z.string(),
  name: z.object({ am: z.string(), en: z.string() }),
  type: z.enum(ORG_TYPES),
  needs: z.array(z.enum(NEEDS)),
  languages: z.array(z.enum(SUPPORT_LANGUAGES)),
  city: z.enum(CITIES),
  hours: z.object({ am: z.string(), en: z.string() }),
  phone: z.string(),
  email: z.string().nullable(),
  website: z.string().nullable(),
  cost: z.enum(['free', 'paid', 'sliding']),
  /** ISO date of the last time an admin checked this entry. */
  lastVerified: z.string(),
  acceptsReports: z.boolean(),
  /** True for the made-up entries used while the real directory does not exist yet. */
  demo: z.boolean(),
})
export type Organisation = z.infer<typeof organisationSchema>

export const organisationListSchema = z.array(organisationSchema)

export interface SupportFilters {
  q: string
  need: Need | ''
  city: City | ''
  language: SupportLanguage | ''
}

export const triageSchema = z.object({
  /** Needs in the order they matter for this situation. */
  needs: z.array(z.enum(NEEDS)),
  organisations: z.array(organisationSchema),
  /** True when the person said they are in danger right now. */
  urgent: z.boolean(),
})

export const TRIAGE_INCIDENTS = [
  'blackmail',
  'threat',
  'harassment',
  'scam',
  'impersonation',
  'other',
] as const
export const TRIAGE_NEEDS = ['legal', 'counselling', 'shelter', 'police', 'digital'] as const
export interface TriageAnswers {
  incident: (typeof TRIAGE_INCIDENTS)[number]
  danger: boolean
  need: (typeof TRIAGE_NEEDS)[number]
  city: City | 'any'
}

export const isStale = (lastVerified: string, now = Date.now()) =>
  now - new Date(lastVerified).getTime() > STALE_AFTER_DAYS * 86_400_000
