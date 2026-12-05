import { delay, http, HttpResponse } from 'msw'
import { deleteEvidenceFor } from '@/features/evidence/mocks'
import { demoOrganisations } from '@/features/support/data'
import { mockBlobs } from '@/mocks/blobs'
import { fail, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import { REPORT_STATUSES } from './options'
import type { IncidentType, ReportStatus } from './options'
import type { NewReportPayload, Report } from './schemas'

const COLLECTION = 'reports'

type StoredReport = Report & { clientId: string }

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** GSH-2026-A7K39Q. The real server guarantees uniqueness; the mock just makes a random one. */
function referenceCode(): string {
  const random = crypto.getRandomValues(new Uint8Array(6))
  const suffix = Array.from(random, (value) => CODE_ALPHABET[value % CODE_ALPHABET.length]).join('')
  return `GSH-${new Date().getFullYear()}-${suffix}`
}

const summary = ({
  id,
  reference,
  status,
  incidentType,
  channel,
  createdAt,
  updatedAt,
}: Report) => ({
  id,
  reference,
  status,
  incidentType,
  channel,
  createdAt,
  updatedAt,
})

/** Which kinds of help suit each kind of incident (FR-REP-10). Steps for each are in the i18n files. */
const ROUTING: Record<IncidentType, string[]> = {
  harassment: ['platform', 'psychosocial', 'legal_aid'],
  threat: ['police_cyber', 'legal_aid', 'psychosocial', 'platform'],
  blackmail: ['police_cyber', 'legal_aid', 'psychosocial', 'platform'],
  hate: ['platform', 'regulator', 'legal_aid'],
  impersonation: ['platform', 'police_cyber'],
  scam: ['platform', 'police_cyber'],
  ncii: ['police_cyber', 'legal_aid', 'psychosocial', 'platform'],
  stalking: ['police_cyber', 'psychosocial', 'legal_aid'],
  other: ['legal_aid', 'psychosocial'],
}

function mutate(
  userId: string,
  id: string,
  change: (report: StoredReport) => StoredReport,
): StoredReport | null {
  const store = mockData(userId)
  const reports = store.get<StoredReport[]>(COLLECTION, [])
  const found = reports.find((item) => item.id === id)
  if (!found) return null
  const next = { ...change(found), updatedAt: new Date().toISOString() }
  store.set(
    COLLECTION,
    reports.map((item) => (item.id === id ? next : item)),
  )
  return next
}

export const reportHandlers = [
  http.get('*/v1/reports', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(300)
    const reports = mockData(user.id).get<StoredReport[]>(COLLECTION, [])
    return HttpResponse.json(
      [...reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(summary),
    )
  }),

  http.get('*/v1/reports/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const report = mockData(user.id)
      .get<StoredReport[]>(COLLECTION, [])
      .find((item) => item.id === params.id)
    if (!report) return fail(404, 'not_found')
    await delay(250)
    return HttpResponse.json(report)
  }),

  http.post('*/v1/reports', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const clientId = request.headers.get('Idempotency-Key') ?? crypto.randomUUID()
    const store = mockData(user.id)
    const reports = store.get<StoredReport[]>(COLLECTION, [])
    await delay(700)
    // A retry with the same key returns the report that was already made.
    const existing = reports.find((item) => item.clientId === clientId)
    if (existing) return HttpResponse.json(summary(existing))

    const payload = (await request.json()) as NewReportPayload
    const now = new Date().toISOString()
    const created: StoredReport = {
      ...payload,
      id: crypto.randomUUID().slice(0, 8),
      clientId,
      reference: referenceCode(),
      status: 'documented',
      anonymous: false,
      shares: [],
      createdAt: now,
      updatedAt: now,
    }
    store.set(COLLECTION, [...reports, created])
    return HttpResponse.json(summary(created))
  }),

  http.put('*/v1/reports/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const payload = (await request.json()) as NewReportPayload
    await delay(500)
    const updated = mutate(user.id, String(params.id), (report) => ({
      ...report,
      ...payload,
      hasVoiceNote: payload.hasVoiceNote || report.hasVoiceNote,
    }))
    return updated ? HttpResponse.json(updated) : fail(404, 'not_found')
  }),

  http.patch('*/v1/reports/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const change = (await request.json()) as { status?: ReportStatus; anonymous?: boolean }
    if (change.status && !REPORT_STATUSES.includes(change.status)) return fail(400, 'invalid_input')
    await delay(250)
    const updated = mutate(user.id, String(params.id), (report) => ({
      ...report,
      status: change.status ?? report.status,
      anonymous: change.anonymous ?? report.anonymous,
    }))
    return updated ? HttpResponse.json(updated) : fail(404, 'not_found')
  }),

  http.delete('*/v1/reports/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const store = mockData(user.id)
    const reports = store.get<StoredReport[]>(COLLECTION, [])
    if (!reports.some((item) => item.id === params.id)) return fail(404, 'not_found')
    const id = String(params.id)
    await deleteEvidenceFor(user.id, id)
    await mockBlobs.delete(`voice:${user.id}:${id}`)
    store.set(
      COLLECTION,
      reports.filter((item) => item.id !== id),
    )
    await delay(300)
    return HttpResponse.json({ ok: true })
  }),

  http.put('*/v1/reports/:id/voice', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const exists = mockData(user.id)
      .get<StoredReport[]>(COLLECTION, [])
      .some((item) => item.id === params.id)
    if (!exists) return fail(404, 'not_found')
    await mockBlobs.put(`voice:${user.id}:${String(params.id)}`, await request.blob())
    await delay(300)
    return HttpResponse.json({ ok: true })
  }),

  // Organisations that accept shared reports (FR-REP-12).
  http.get('*/v1/partners', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    await delay(200)
    return HttpResponse.json(
      demoOrganisations()
        .filter((org) => org.acceptsReports)
        .map(({ id, name }) => ({ id, name })),
    )
  }),

  http.post('*/v1/reports/:id/shares', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const { orgId, consent } = (await request.json()) as { orgId?: string; consent?: boolean }
    // Sharing needs an explicit yes, and the date of it is recorded.
    if (!orgId || consent !== true) return fail(400, 'invalid_input')
    await delay(300)
    const updated = mutate(user.id, String(params.id), (report) => ({
      ...report,
      shares: [
        ...report.shares.filter((share) => share.orgId !== orgId),
        { orgId, consentAt: new Date().toISOString() },
      ],
    }))
    return updated ? HttpResponse.json(updated) : fail(404, 'not_found')
  }),

  http.delete('*/v1/reports/:id/shares/:orgId', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(250)
    const updated = mutate(user.id, String(params.id), (report) => ({
      ...report,
      shares: report.shares.filter((share) => share.orgId !== params.orgId),
    }))
    return updated ? HttpResponse.json(updated) : fail(404, 'not_found')
  }),

  http.get('*/v1/routing/:incidentType', async ({ request, params }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const channels = ROUTING[params.incidentType as IncidentType]
    if (!channels) return fail(404, 'not_found')
    await delay(200)
    return HttpResponse.json({ channels })
  }),
]
