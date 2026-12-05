import { z } from 'zod'
import { api } from '@/lib/api/client'
import { reportListSchema, reportSchema, reportSummarySchema } from './schemas'
import type { NewReportPayload } from './schemas'
import type { ReportStatus } from './options'

const partnersSchema = z.array(
  z.object({ id: z.string(), name: z.object({ am: z.string(), en: z.string() }) }),
)
const routingSchema = z.object({ channels: z.array(z.string()) })
const okSchema = z.object({ ok: z.literal(true) })

const voiceResponse = z.object({ ok: z.literal(true) })

export const reportsApi = {
  list: () => api('/reports', { schema: reportListSchema }),

  get: (id: string) => api(`/reports/${encodeURIComponent(id)}`, { schema: reportSchema }),

  /** The draft id is the idempotency key, so a retry after a dropped connection never makes a second report. */
  create: (payload: NewReportPayload, draftId: string) =>
    api('/reports', {
      method: 'POST',
      body: payload,
      schema: reportSummarySchema,
      idempotencyKey: draftId,
    }),

  /** Saves edits to a report that was already sent. */
  update: (id: string, payload: NewReportPayload) =>
    api(`/reports/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload,
      schema: reportSchema,
    }),

  patch: (id: string, change: { status?: ReportStatus; anonymous?: boolean }) =>
    api(`/reports/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: change,
      schema: reportSchema,
    }),

  /** Permanent: the report and its evidence are removed (FR-REP-14). */
  remove: (id: string) =>
    api(`/reports/${encodeURIComponent(id)}`, { method: 'DELETE', schema: okSchema }),

  partners: () => api('/partners', { schema: partnersSchema }),

  share: (id: string, orgId: string) =>
    api(`/reports/${encodeURIComponent(id)}/shares`, {
      method: 'POST',
      body: { orgId, consent: true },
      schema: reportSchema,
    }),

  revoke: (id: string, orgId: string) =>
    api(`/reports/${encodeURIComponent(id)}/shares/${encodeURIComponent(orgId)}`, {
      method: 'DELETE',
      schema: reportSchema,
    }),

  routing: (incidentType: string) =>
    api(`/routing/${encodeURIComponent(incidentType)}`, { schema: routingSchema }),

  uploadVoice: (id: string, audio: Blob) =>
    api(`/reports/${encodeURIComponent(id)}/voice`, {
      method: 'PUT',
      body: audio,
      schema: voiceResponse,
    }),
}
