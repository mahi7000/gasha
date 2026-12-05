import { z } from 'zod'
import { api } from '@/lib/api/client'
import {
  campaignSchema,
  feedPageSchema,
  petitionSchema,
  redactionSchema,
  rewriteSchema,
  signResultSchema,
  voteResultSchema,
} from './schemas'
import type { Category, FlagReason, Sort } from './constants'

const enc = encodeURIComponent
const okSchema = z.object({ ok: z.literal(true) })

/** What the device sends to publish a campaign: only redacted fields (see payload.ts). */
export interface PublishPayload {
  type: string
  category: string
  language: 'am' | 'en'
  title: string
  body: string
  redactionLog: Array<{ field: string; kind: string; action: string }>
  identity: 'anonymous' | 'alias'
  includeMedia: boolean
  targetInstitution: string
  consents: { public: true; moderation: true; withdraw: true }
  /** Lets the server link the campaign to the private report. It is never sent back out. */
  sourceReportId: string | null
}

export const dimtsachinApi = {
  feed: (params: { category: Category | ''; sort: Sort; cursor: string | null }) => {
    const query = new URLSearchParams({ sort: params.sort })
    if (params.category) query.set('category', params.category)
    if (params.cursor) query.set('cursor', params.cursor)
    return api(`/campaigns?${query.toString()}`, { schema: feedPageSchema })
  },

  get: (id: string) => api(`/campaigns/${enc(id)}`, { schema: campaignSchema }),

  mine: () => api('/campaigns/mine', { schema: z.array(campaignSchema) }),

  /** `key` makes a retried vote safe: the server counts it once (NFR-SCAL-01). */
  vote: (id: string, voted: boolean, key: string) =>
    api(`/campaigns/${enc(id)}/vote`, {
      method: voted ? 'POST' : 'DELETE',
      schema: voteResultSchema,
      idempotencyKey: key,
    }),

  flag: (id: string, reason: FlagReason) =>
    api(`/campaigns/${enc(id)}/flag`, { method: 'POST', body: { reason }, schema: okSchema }),

  create: (payload: PublishPayload) =>
    api('/campaigns', { method: 'POST', body: payload, schema: campaignSchema }),

  edit: (id: string, payload: PublishPayload) =>
    api(`/campaigns/${enc(id)}`, {
      method: 'PATCH',
      body: { action: 'edit', ...payload },
      schema: campaignSchema,
    }),

  addMedia: (id: string, image: Blob) =>
    api(`/campaigns/${enc(id)}/media`, { method: 'POST', body: image, schema: okSchema }),

  submit: (id: string) =>
    api(`/campaigns/${enc(id)}`, {
      method: 'PATCH',
      body: { action: 'submit' },
      schema: campaignSchema,
    }),

  withdraw: (id: string) =>
    api(`/campaigns/${enc(id)}`, {
      method: 'PATCH',
      body: { action: 'withdraw' },
      schema: campaignSchema,
    }),

  /** Demo only: the stand-in moderator. Not part of the real API. */
  demoDecision: (id: string, decision: 'approve' | 'changes' | 'reject') =>
    api(`/demo/campaigns/${enc(id)}/decision`, {
      method: 'POST',
      body: { decision },
      schema: campaignSchema,
    }),

  petitions: () => api('/petitions', { schema: z.array(petitionSchema) }),

  petition: (id: string) => api(`/petitions/${enc(id)}`, { schema: petitionSchema }),

  sign: (id: string, signed: boolean, key: string) =>
    api(`/petitions/${enc(id)}/sign`, {
      method: signed ? 'POST' : 'DELETE',
      schema: signResultSchema,
      idempotencyKey: key,
    }),

  rewrite: (text: string, language: 'am' | 'en') =>
    api('/ai/rewrite-neutral', { method: 'POST', body: { text, language }, schema: rewriteSchema }),

  redactSuggest: (title: string, body: string) =>
    api('/ai/redact-suggest', { method: 'POST', body: { title, body }, schema: redactionSchema }),
}
