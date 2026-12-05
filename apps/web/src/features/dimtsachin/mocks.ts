import { delay, http, HttpResponse, sse } from 'msw'
import { addNotification } from '@/features/notifications/mocks'
import { fail, publicUser, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import { PUBLIC_STATUSES } from './constants'
import type { CampaignStatus } from './constants'
import {
  SEED_CAMPAIGNS,
  SEED_PETITIONS,
  seedDeadline,
  seedPublishedAt,
  seedUpdateTime,
} from './data'
import { detectPii } from './pii'
import { neutralRewrite } from './rewrite'
import type { Bilingual, Campaign, CampaignSummary, Petition } from './schemas'

const VOTES = 'campaigns.votes'
const MINE = 'campaigns.mine'
const FLAGS = 'campaigns.flags'
const SIGNED = 'petitions.signed'

type MockUser = NonNullable<ReturnType<typeof userFromAuth>>

/** A campaign this person made. The server keeps it; only redacted fields are ever public. */
interface Stored {
  id: string
  category: Campaign['category']
  type: Campaign['type']
  title: Bilingual
  body: Bilingual
  targetInstitution: string | null
  status: CampaignStatus
  publishedAt: string | null
  voteCount: number
  media: Array<{ id: string; url: string }>
  updates: Campaign['updates']
  creatorLabel: string | null
  moderationReason: string | null
  /** Kept server-side only, and never sent back out (FR-DIM-01). */
  sourceReportId: string | null
}

/** Votes that "other women" cast while a page is open, so live counts visibly move. */
const live: Record<string, number> = {}

const votesOf = (userId: string) => mockData(userId).get<string[]>(VOTES, [])
const mineOf = (userId: string) => mockData(userId).get<Stored[]>(MINE, [])
const saveMine = (userId: string, list: Stored[]) => mockData(userId).set(MINE, list)

const countOf = (userId: string, id: string, base: number) =>
  base + (live[id] ?? 0) + (votesOf(userId).includes(id) ? 1 : 0)

function detailOf(user: MockUser, id: string): Campaign | null {
  const seed = SEED_CAMPAIGNS.find((item) => item.id === id)
  if (seed) {
    return {
      id: seed.id,
      category: seed.category,
      type: seed.type,
      title: seed.title,
      body: seed.body,
      voteCount: countOf(user.id, id, seed.baseCount),
      status: seed.status,
      publishedAt: seedPublishedAt(seed),
      hasMedia: false,
      demo: true,
      targetInstitution: seed.target,
      media: [],
      updates: seed.updates.map((update, index) => ({
        id: `${id}-u${index}`,
        authorRole: update.role,
        body: update.body,
        createdAt: seedUpdateTime(update.daysAgo),
      })),
      myVote: votesOf(user.id).includes(id),
      isMine: false,
      creatorLabel: null,
      moderationReason: null,
    }
  }
  const mine = mineOf(user.id).find((item) => item.id === id)
  if (!mine) return null
  return {
    id: mine.id,
    category: mine.category,
    type: mine.type,
    title: mine.title,
    body: mine.body,
    voteCount: countOf(user.id, id, mine.voteCount),
    status: mine.status,
    publishedAt: mine.publishedAt,
    hasMedia: mine.media.length > 0,
    demo: false,
    targetInstitution: mine.targetInstitution,
    media: mine.media,
    updates: mine.updates,
    myVote: votesOf(user.id).includes(id),
    isMine: true,
    creatorLabel: mine.creatorLabel,
    moderationReason: mine.moderationReason,
  }
}

const summaryOf = (detail: Campaign): CampaignSummary => ({
  id: detail.id,
  category: detail.category,
  type: detail.type,
  title: detail.title,
  voteCount: detail.voteCount,
  status: detail.status,
  publishedAt: detail.publishedAt,
  hasMedia: detail.hasMedia,
  demo: detail.demo,
})

/** Public campaigns: the demo ones, plus this person's own once they are approved. */
function publicFeed(user: MockUser): Campaign[] {
  const ids = [...SEED_CAMPAIGNS.map((item) => item.id), ...mineOf(user.id).map((item) => item.id)]
  return ids
    .map((id) => detailOf(user, id))
    .filter((item): item is Campaign => item !== null && PUBLIC_STATUSES.includes(item.status))
}

function gate(user: MockUser) {
  if (!user.phoneVerified) return fail(403, 'phone_not_verified')
  const until = publicUser(user).cooldownUntil
  if (until) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((new Date(until).getTime() - Date.now()) / 1000),
    )
    return HttpResponse.json({ error: { code: 'cooldown', retryAfterSeconds } }, { status: 403 })
  }
  return null
}

const ageDays = (iso: string | null) =>
  iso ? (Date.now() - new Date(iso).getTime()) / 86_400_000 : 0

export const dimtsachinHandlers = [
  http.get('*/v1/campaigns', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const query = new URL(request.url).searchParams
    const category = query.get('category')
    const sort = query.get('sort') ?? 'trending'
    const offset = Number(query.get('cursor') ?? 0) || 0
    const limit = Math.min(Number(query.get('limit') ?? 6) || 6, 20)

    const items = publicFeed(user).filter((item) => !category || item.category === category)
    items.sort((a, b) => {
      if (sort === 'new') return (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')
      if (sort === 'supported') return b.voteCount - a.voteCount
      const score = (item: Campaign) => item.voteCount / (ageDays(item.publishedAt) + 2) ** 1.2
      return score(b) - score(a)
    })
    const page = items.slice(offset, offset + limit)
    await delay(500)
    return HttpResponse.json({
      items: page.map(summaryOf),
      nextCursor: offset + limit < items.length ? String(offset + limit) : null,
    })
  }),

  http.get('*/v1/campaigns/mine', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(300)
    const list = mineOf(user.id)
      .map((item) => detailOf(user, item.id))
      .filter((item): item is Campaign => item !== null)
      .sort((a, b) => b.id.localeCompare(a.id))
    return HttpResponse.json(list)
  }),

  http.get('*/v1/campaigns/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const detail = detailOf(user, String(params.id))
    // Anything not public is visible only to its creator.
    if (!detail || (!detail.isMine && !PUBLIC_STATUSES.includes(detail.status)))
      return fail(404, 'not_found')
    await delay(300)
    return HttpResponse.json(detail)
  }),

  http.post('*/v1/campaigns', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    if (!user.phoneVerified) return fail(403, 'phone_not_verified')
    const payload = (await request.json()) as {
      type: Stored['type']
      category: Stored['category']
      language: 'am' | 'en'
      title: string
      body: string
      identity: 'anonymous' | 'alias'
      targetInstitution?: string
      consents?: { public?: boolean; moderation?: boolean; withdraw?: boolean }
      sourceReportId?: string | null
    }
    const consents = payload.consents
    if (!consents?.public || !consents.moderation || !consents.withdraw)
      return fail(400, 'consent_required')
    const text = (value: string): Bilingual =>
      payload.language === 'am' ? { am: value, en: null } : { en: value, am: null }
    const created: Stored = {
      id: `c-${crypto.randomUUID().slice(0, 8)}`,
      category: payload.category,
      type: payload.type,
      title: text(payload.title),
      body: text(payload.body),
      targetInstitution: payload.targetInstitution?.trim() || null,
      status: 'draft',
      publishedAt: null,
      voteCount: 0,
      media: [],
      updates: [],
      creatorLabel: payload.identity === 'alias' ? (user.alias ?? null) : null,
      moderationReason: null,
      sourceReportId: payload.sourceReportId ?? null,
    }
    saveMine(user.id, [...mineOf(user.id), created])
    await delay(500)
    return HttpResponse.json(detailOf(user, created.id))
  }),

  // Redacted pictures only: the device sends the blurred copy, never the original.
  http.post('*/v1/campaigns/:id/media', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const blob = await request.blob()
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
    const list = mineOf(user.id)
    if (!list.some((item) => item.id === params.id)) return fail(404, 'not_found')
    saveMine(
      user.id,
      list.map((item) =>
        item.id === params.id
          ? { ...item, media: [...item.media, { id: crypto.randomUUID().slice(0, 6), url }] }
          : item,
      ),
    )
    await delay(300)
    return HttpResponse.json({ ok: true })
  }),

  http.patch('*/v1/campaigns/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const body = (await request.json()) as {
      action: 'submit' | 'withdraw' | 'edit'
      title?: string
      body?: string
      language?: 'am' | 'en'
      category?: Stored['category']
      type?: Stored['type']
      targetInstitution?: string
      identity?: 'anonymous' | 'alias'
    }
    const list = mineOf(user.id)
    const current = list.find((item) => item.id === params.id)
    if (!current) return fail(404, 'not_found')

    let next: Stored = current
    if (body.action === 'withdraw') {
      // Immediate, from any state: it leaves public view and its counts go with it (FR-DIM-03).
      next = { ...current, status: 'withdrawn' }
    } else if (body.action === 'submit') {
      if (current.status !== 'draft' && current.status !== 'needs_changes')
        return fail(409, 'invalid_state')
      next = { ...current, status: 'pending_review', moderationReason: null }
    } else if (body.action === 'edit') {
      if (current.status !== 'draft' && current.status !== 'needs_changes')
        return fail(409, 'invalid_state')
      const language = body.language ?? 'en'
      const text = (value: string): Bilingual =>
        language === 'am' ? { am: value, en: null } : { en: value, am: null }
      next = {
        ...current,
        title: body.title ? text(body.title) : current.title,
        body: body.body ? text(body.body) : current.body,
        category: body.category ?? current.category,
        type: body.type ?? current.type,
        targetInstitution: body.targetInstitution?.trim() || null,
        creatorLabel: body.identity
          ? body.identity === 'alias'
            ? (user.alias ?? null)
            : null
          : current.creatorLabel,
      }
    }
    saveMine(
      user.id,
      list.map((item) => (item.id === next.id ? next : item)),
    )
    await delay(300)
    return HttpResponse.json(detailOf(user, next.id))
  }),

  // Demo only: stands in for the moderator, so the whole flow can be tried (Phase 4 has the real dashboard).
  http.post('*/v1/demo/campaigns/:id/decision', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const { decision } = (await request.json()) as { decision: 'approve' | 'changes' | 'reject' }
    const list = mineOf(user.id)
    const current = list.find((item) => item.id === params.id)
    if (!current || current.status !== 'pending_review') return fail(409, 'invalid_state')
    const now = new Date().toISOString()
    const next: Stored =
      decision === 'approve'
        ? {
            ...current,
            status: 'active',
            publishedAt: now,
            updates: [
              ...current.updates,
              {
                id: crypto.randomUUID().slice(0, 6),
                authorRole: 'moderator',
                body: 'This campaign was approved and is now public.',
                createdAt: now,
              },
            ],
          }
        : decision === 'changes'
          ? {
              ...current,
              status: 'needs_changes',
              moderationReason:
                'Demo reason: please remove any detail that could identify someone, then send it again.',
            }
          : {
              ...current,
              status: 'rejected',
              moderationReason: 'Demo reason: this does not meet the rules for public campaigns.',
            }
    saveMine(
      user.id,
      list.map((item) => (item.id === next.id ? next : item)),
    )
    addNotification(user.id, 'status_change', { campaignId: next.id, status: next.status })
    await delay(300)
    return HttpResponse.json(detailOf(user, next.id))
  }),

  http.post('*/v1/campaigns/:id/vote', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const blocked = gate(user)
    if (blocked) return blocked
    const id = String(params.id)
    const detail = detailOf(user, id)
    if (!detail || !PUBLIC_STATUSES.includes(detail.status)) return fail(404, 'not_found')
    // Idempotent: voting again changes nothing and returns the same answer (FR-DIM-06).
    const votes = votesOf(user.id)
    if (!votes.includes(id)) mockData(user.id).set(VOTES, [...votes, id])
    await delay(250)
    return HttpResponse.json({ voted: true, voteCount: detailOf(user, id)?.voteCount ?? 0 })
  }),

  http.delete('*/v1/campaigns/:id/vote', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const blocked = gate(user)
    if (blocked) return blocked
    const id = String(params.id)
    mockData(user.id).set(
      VOTES,
      votesOf(user.id).filter((item) => item !== id),
    )
    await delay(250)
    return HttpResponse.json({ voted: false, voteCount: detailOf(user, id)?.voteCount ?? 0 })
  }),

  http.post('*/v1/campaigns/:id/flag', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const { reason } = (await request.json()) as { reason?: string }
    if (!reason) return fail(400, 'invalid_input')
    const store = mockData(user.id)
    store.set(FLAGS, [
      ...store.get<unknown[]>(FLAGS, []),
      { campaignId: params.id, reason, at: Date.now() },
    ])
    await delay(300)
    return HttpResponse.json({ ok: true })
  }),

  // Live vote totals. Only counts are sent, never who voted (FR-DIM-07). The real server feeds this from
  // Postgres LISTEN/NOTIFY; here other women's votes arrive every few seconds.
  sse('*/v1/campaigns/:id/stream', ({ request, params, client }) => {
    const id = String(params.id)
    const userId = new URL(request.url).searchParams.get('u') ?? ''
    const send = () => {
      const base =
        SEED_CAMPAIGNS.find((item) => item.id === id)?.baseCount ??
        mockData(userId)
          .get<Stored[]>(MINE, [])
          .find((item) => item.id === id)?.voteCount ??
        0
      client.send({ data: JSON.stringify({ count: countOf(userId, id, base) }) })
    }
    send()
    const timer = setInterval(() => {
      live[id] = (live[id] ?? 0) + 1 + Math.floor(Math.random() * 2)
      send()
    }, 4000)
    request.signal.addEventListener('abort', () => clearInterval(timer))
  }),

  http.get('*/v1/petitions', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(400)
    return HttpResponse.json(SEED_PETITIONS.map((seed) => petitionOf(user, seed.id)))
  }),

  http.get('*/v1/petitions/:id', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const found = SEED_PETITIONS.some((seed) => seed.id === params.id)
    await delay(250)
    return found ? HttpResponse.json(petitionOf(user, String(params.id))) : fail(404, 'not_found')
  }),

  http.post('*/v1/petitions/:id/sign', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const blocked = gate(user)
    if (blocked) return blocked
    const id = String(params.id)
    const signed = mockData(user.id).get<string[]>(SIGNED, [])
    if (!signed.includes(id)) mockData(user.id).set(SIGNED, [...signed, id])
    await delay(250)
    return HttpResponse.json({ signed: true, count: petitionOf(user, id).count })
  }),

  http.delete('*/v1/petitions/:id/sign', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const id = String(params.id)
    mockData(user.id).set(
      SIGNED,
      mockData(user.id)
        .get<string[]>(SIGNED, [])
        .filter((item) => item !== id),
    )
    await delay(250)
    return HttpResponse.json({ signed: false, count: petitionOf(user, id).count })
  }),

  http.post('*/v1/ai/rewrite-neutral', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const { text } = (await request.json()) as { text?: string }
    if (!text?.trim()) return fail(400, 'invalid_input')
    await delay(900)
    return HttpResponse.json(neutralRewrite(text))
  }),

  http.post('*/v1/ai/redact-suggest', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const { title, body } = (await request.json()) as { title?: string; body?: string }
    await delay(900)
    return HttpResponse.json({ title: detectPii(title ?? ''), body: detectPii(body ?? '') })
  }),
]

function petitionOf(user: MockUser, id: string): Petition {
  const seed = SEED_PETITIONS.find((item) => item.id === id)!
  const signed = mockData(user.id).get<string[]>(SIGNED, []).includes(id)
  return {
    id: seed.id,
    title: seed.title,
    body: seed.body,
    goal: seed.goal,
    count: seed.baseCount + (signed ? 1 : 0),
    deadline: seedDeadline(seed.deadlineInDays),
    targetInstitution: seed.target,
    status: 'active',
    signed,
    response: seed.response
      ? { body: seed.response.body, createdAt: seedUpdateTime(seed.response.daysAgo) }
      : null,
    demo: true,
  }
}
