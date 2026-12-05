/** Choices in the report wizard (FR-REP-01). Labels are in the i18n files under reports.* */
export const INCIDENT_TYPES = [
  'harassment',
  'threat',
  'blackmail',
  'hate',
  'impersonation',
  'scam',
  'ncii',
  'stalking',
  'other',
] as const
export type IncidentType = (typeof INCIDENT_TYPES)[number]

export const CHANNELS = [
  'facebook',
  'instagram',
  'tiktok',
  'telegram',
  'whatsapp',
  'sms',
  'call',
  'email',
  'other',
] as const
export type Channel = (typeof CHANNELS)[number]

export const INVOLVED_KINDS = ['known', 'unknown', 'handle'] as const
export type InvolvedKind = (typeof INVOLVED_KINDS)[number]

export const IMPACT_KINDS = ['fear', 'emotional', 'sleep', 'work', 'money', 'family'] as const
export type ImpactKind = (typeof IMPACT_KINDS)[number]

export const OUTCOME_KINDS = ['remove', 'stop', 'legal', 'support', 'document'] as const
export type OutcomeKind = (typeof OUTCOME_KINDS)[number]

/** The six private statuses a person can give a report (FR-REP-11). */
export const REPORT_STATUSES = [
  'draft',
  'documented',
  'reported_platform',
  'reported_authority',
  'support_received',
  'closed',
] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

export const DESCRIPTION_LIMIT = 5000
export const NOTE_LIMIT = 1000
export const WIZARD_STEPS = 6
/** Longest voice note, so a forgotten recording cannot grow without end. */
export const VOICE_NOTE_MAX_MS = 3 * 60 * 1000
