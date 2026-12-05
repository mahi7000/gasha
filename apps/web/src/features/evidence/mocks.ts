import { delay, http, HttpResponse } from 'msw'
import { mockBlobs } from '@/mocks/blobs'
import { fail, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import type { EvidenceItem, EvidenceMeta } from './schemas'

const COLLECTION = 'evidence'
const LINK_LIFETIME_MS = 2 * 60 * 1000

type Stored = EvidenceItem & { uploaded: boolean }

const blobKey = (userId: string, id: string) => `evidence:${userId}:${id}`
const publicItem = (item: Stored): EvidenceItem => {
  const copy: Partial<Stored> = { ...item }
  delete copy.uploaded
  return copy as EvidenceItem
}
// Stand-in for a real signature; the real server signs with a secret key.
const sign = (id: string, expires: number) => btoa(`${id}.${expires}.mock`)

async function sha256Hex(blob: Blob) {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Removes a report's evidence files, used when the report itself is deleted (FR-REP-14). */
export async function deleteEvidenceFor(userId: string, reportId: string) {
  const store = mockData(userId)
  const all = store.get<Stored[]>(COLLECTION, [])
  for (const item of all.filter((entry) => entry.reportId === reportId)) {
    await mockBlobs.delete(blobKey(userId, item.id))
  }
  store.set(
    COLLECTION,
    all.filter((entry) => entry.reportId !== reportId),
  )
}

export const evidenceHandlers = [
  http.get('*/v1/evidence', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(300)
    return HttpResponse.json(
      mockData(user.id)
        .get<Stored[]>(COLLECTION, [])
        .filter((item) => item.uploaded)
        .map(publicItem),
    )
  }),

  http.get('*/v1/reports/:id/evidence', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(200)
    return HttpResponse.json(
      mockData(user.id)
        .get<Stored[]>(COLLECTION, [])
        .filter((item) => item.uploaded && item.reportId === params.id)
        .map(publicItem),
    )
  }),

  http.post('*/v1/reports/:id/evidence', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const store = mockData(user.id)
    const reportExists = store
      .get<Array<{ id: string }>>('reports', [])
      .some((report) => report.id === params.id)
    if (!reportExists) return fail(404, 'not_found')
    const meta = (await request.json()) as EvidenceMeta
    const id = crypto.randomUUID().slice(0, 8)
    const record: Stored = {
      ...meta,
      id,
      reportId: String(params.id),
      uploadedAt: new Date().toISOString(),
      uploaded: false,
    }
    store.set(COLLECTION, [...store.get<Stored[]>(COLLECTION, []), record])
    await delay(150)
    return HttpResponse.json({ id, uploadUrl: `/v1/uploads/${id}?u=${user.id}` })
  }),

  http.put('*/v1/uploads/:id', async ({ request, params }) => {
    const userId = new URL(request.url).searchParams.get('u')
    if (!userId) return fail(401, 'unauthenticated')
    const store = mockData(userId)
    const all = store.get<Stored[]>(COLLECTION, [])
    const record = all.find((item) => item.id === params.id)
    if (!record) return fail(404, 'not_found')
    const file = await request.blob()
    await delay(500)
    // The server checks the fingerprint the device computed against what actually arrived.
    if ((await sha256Hex(file)) !== record.sha256) {
      store.set(
        COLLECTION,
        all.filter((item) => item.id !== record.id),
      )
      return fail(422, 'hash_mismatch')
    }
    await mockBlobs.put(blobKey(userId, record.id), file)
    store.set(
      COLLECTION,
      all.map((item) => (item.id === record.id ? { ...item, uploaded: true } : item)),
    )
    return HttpResponse.json({ ok: true })
  }),

  http.get('*/v1/reports/:id/evidence/:eid', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const found = mockData(user.id)
      .get<Stored[]>(COLLECTION, [])
      .find((item) => item.id === params.eid && item.reportId === params.id && item.uploaded)
    if (!found) return fail(404, 'not_found')
    const expires = Date.now() + LINK_LIFETIME_MS
    await delay(150)
    return HttpResponse.json({
      url: `/v1/files/${found.id}?u=${user.id}&exp=${expires}&sig=${sign(found.id, expires)}`,
      expiresAt: new Date(expires).toISOString(),
    })
  }),

  // What a signed link opens. It carries its own proof, so it needs no sign-in, and it expires.
  http.get('*/v1/files/:eid', async ({ request, params }) => {
    const query = new URL(request.url).searchParams
    const userId = query.get('u') ?? ''
    const expires = Number(query.get('exp'))
    const id = String(params.eid)
    if (!userId || query.get('sig') !== sign(id, expires)) return fail(403, 'link_invalid')
    if (Date.now() > expires) return fail(403, 'link_expired')
    const record = mockData(userId)
      .get<Stored[]>(COLLECTION, [])
      .find((item) => item.id === id)
    const blob = await mockBlobs.get(blobKey(userId, id))
    if (!record || !blob) return fail(404, 'not_found')
    return new HttpResponse(blob, {
      headers: { 'Content-Type': record.mime, 'Cache-Control': 'no-store' },
    })
  }),

  http.delete('*/v1/reports/:id/evidence/:eid', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const store = mockData(user.id)
    const all = store.get<Stored[]>(COLLECTION, [])
    if (!all.some((item) => item.id === params.eid && item.reportId === params.id))
      return fail(404, 'not_found')
    await mockBlobs.delete(blobKey(user.id, String(params.eid)))
    store.set(
      COLLECTION,
      all.filter((item) => item.id !== params.eid),
    )
    await delay(200)
    return HttpResponse.json({ ok: true })
  }),
]
