import { z } from 'zod'
import {
  CHANNELS,
  DESCRIPTION_LIMIT,
  IMPACT_KINDS,
  INCIDENT_TYPES,
  INVOLVED_KINDS,
  NOTE_LIMIT,
  OUTCOME_KINDS,
  REPORT_STATUSES,
} from './options'
import type { Channel, ImpactKind, IncidentType, InvolvedKind, OutcomeKind } from './options'

export interface TimelineEntry {
  id: string
  /** YYYY-MM-DD */
  date: string
  note: string
}

/**
 * The working copy of a report while it is being written (FR-REP-02). It lives in
 * IndexedDB, encrypted on the device, and is deleted once the report is sent.
 */
export interface ReportDraft {
  id: string
  createdAt: string
  updatedAt: string
  /** Furthest wizard step reached, 1 to 6, so "Continue" opens where the person stopped. */
  step: number
  incidentType: IncidentType | ''
  channel: Channel | ''
  whenKind: 'exact' | 'period'
  /** YYYY-MM-DD: the day it happened, or the first day of a period. */
  date: string
  /** HH:MM, optional, only for an exact date. */
  time: string
  dateTo: string
  involvedKind: InvolvedKind | ''
  involvedDetail: string
  description: string
  timeline: TimelineEntry[]
  voiceNote: { durationMs: number; mime: string } | null
  impactKinds: ImpactKind[]
  impactNote: string
  outcomeKinds: OutcomeKind[]
  outcomeNote: string
  /** Set when the draft was created from an AI Check result. */
  aiSummary: { category: string; severity: string } | null
  /** Submitted while offline: waiting for a connection. */
  queued: boolean
  /** Set when editing a report that was already sent: saving updates it instead of making a new one. */
  reportId: string | null
}

export const todayIso = () => new Date().toISOString().slice(0, 10)

export function emptyDraft(id: string): ReportDraft {
  const now = new Date().toISOString()
  return {
    id,
    createdAt: now,
    updatedAt: now,
    step: 1,
    incidentType: '',
    channel: '',
    whenKind: 'exact',
    date: todayIso(),
    time: '',
    dateTo: '',
    involvedKind: '',
    involvedDetail: '',
    description: '',
    timeline: [],
    voiceNote: null,
    impactKinds: [],
    impactNote: '',
    outcomeKinds: [],
    outcomeNote: '',
    aiSummary: null,
    queued: false,
    reportId: null,
  }
}

/**
 * Per-step form rules. Messages are i18n keys, shown through t() like every other
 * validation message.
 */
export const incidentStepSchema = z
  .object({
    incidentType: z.enum(INCIDENT_TYPES, { error: 'reports.errors.incidentType' }),
    channel: z.enum(CHANNELS, { error: 'reports.errors.channel' }),
    whenKind: z.enum(['exact', 'period']),
    date: z
      .string()
      .min(1, { error: 'reports.errors.date' })
      .refine((value) => value <= todayIso(), { error: 'reports.errors.dateFuture' }),
    time: z.string().optional(),
    dateTo: z.string().optional(),
  })
  .superRefine((value, context) => {
    if (value.whenKind !== 'period') return
    if (!value.dateTo) {
      context.addIssue({ code: 'custom', path: ['dateTo'], message: 'reports.errors.dateTo' })
    } else if (value.dateTo < value.date) {
      context.addIssue({ code: 'custom', path: ['dateTo'], message: 'reports.errors.dateOrder' })
    } else if (value.dateTo > todayIso()) {
      context.addIssue({ code: 'custom', path: ['dateTo'], message: 'reports.errors.dateFuture' })
    }
  })

export const involvedStepSchema = z
  .object({
    involvedKind: z.enum(INVOLVED_KINDS, { error: 'reports.errors.involved' }),
    involvedDetail: z.string().trim().max(200, { error: 'reports.errors.tooLong' }),
  })
  .superRefine((value, context) => {
    if (value.involvedKind !== 'unknown' && !value.involvedDetail) {
      context.addIssue({
        code: 'custom',
        path: ['involvedDetail'],
        message: 'reports.errors.involvedDetail',
      })
    }
  })

export const happenedStepSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, { error: 'reports.errors.descriptionShort' })
    .max(DESCRIPTION_LIMIT, { error: 'reports.errors.tooLong' }),
})

export const impactStepSchema = z.object({
  impactKinds: z.array(z.enum(IMPACT_KINDS)),
  impactNote: z.string().trim().max(NOTE_LIMIT, { error: 'reports.errors.tooLong' }),
})

export const outcomeStepSchema = z.object({
  outcomeKinds: z.array(z.enum(OUTCOME_KINDS)),
  outcomeNote: z.string().trim().max(NOTE_LIMIT, { error: 'reports.errors.tooLong' }),
})

/** What the server stores for a submitted report. */
export const reportSummarySchema = z.object({
  id: z.string(),
  /** Server-issued, like GSH-2026-A7K39Q (FR-REP-06). */
  reference: z.string(),
  status: z.enum(REPORT_STATUSES),
  incidentType: z.enum(INCIDENT_TYPES),
  channel: z.enum(CHANNELS),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type ReportSummary = z.infer<typeof reportSummarySchema>

export const reportSchema = reportSummarySchema.extend({
  whenKind: z.enum(['exact', 'period']),
  date: z.string(),
  time: z.string(),
  dateTo: z.string(),
  involvedKind: z.enum(INVOLVED_KINDS),
  involvedDetail: z.string(),
  description: z.string(),
  timeline: z.array(z.object({ id: z.string(), date: z.string(), note: z.string() })),
  hasVoiceNote: z.boolean(),
  impactKinds: z.array(z.enum(IMPACT_KINDS)),
  impactNote: z.string(),
  outcomeKinds: z.array(z.enum(OUTCOME_KINDS)),
  outcomeNote: z.string(),
  /** Exports leave out the alias when this is on (FR-REP-13). */
  anonymous: z.boolean().default(false),
  /** Organisations the person has agreed to share with (FR-REP-12). */
  shares: z.array(z.object({ orgId: z.string(), consentAt: z.string() })).default([]),
})
export type Report = z.infer<typeof reportSchema>

export const reportListSchema = z.array(reportSummarySchema)

/** The body of POST /reports, built from a finished draft. */
export interface NewReportPayload {
  incidentType: IncidentType
  channel: Channel
  whenKind: 'exact' | 'period'
  date: string
  time: string
  dateTo: string
  involvedKind: InvolvedKind
  involvedDetail: string
  description: string
  timeline: TimelineEntry[]
  hasVoiceNote: boolean
  impactKinds: ImpactKind[]
  impactNote: string
  outcomeKinds: OutcomeKind[]
  outcomeNote: string
}

/** Null when the draft is not complete enough to send. */
export function draftToPayload(draft: ReportDraft): NewReportPayload | null {
  if (!draft.incidentType || !draft.channel || !draft.involvedKind) return null
  if (draft.description.trim().length < 10) return null
  return {
    incidentType: draft.incidentType,
    channel: draft.channel,
    whenKind: draft.whenKind,
    date: draft.date,
    time: draft.whenKind === 'exact' ? draft.time : '',
    dateTo: draft.whenKind === 'period' ? draft.dateTo : '',
    involvedKind: draft.involvedKind,
    involvedDetail: draft.involvedKind === 'unknown' ? '' : draft.involvedDetail,
    description: draft.description.trim(),
    timeline: draft.timeline,
    hasVoiceNote: draft.voiceNote !== null,
    impactKinds: draft.impactKinds,
    impactNote: draft.impactNote,
    outcomeKinds: draft.outcomeKinds,
    outcomeNote: draft.outcomeNote,
  }
}

/** The first wizard step with something missing, or null when the report can be sent. */
export function firstMissingStep(draft: ReportDraft): number | null {
  if (!draft.incidentType || !draft.channel || !draft.date) return 1
  if (draft.whenKind === 'period' && !draft.dateTo) return 1
  if (!draft.involvedKind || (draft.involvedKind !== 'unknown' && !draft.involvedDetail.trim()))
    return 2
  if (draft.description.trim().length < 10) return 3
  return null
}
