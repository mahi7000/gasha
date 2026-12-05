import { decrypt, encrypt, getDeviceKey } from '@/lib/crypto'
import type { Encrypted } from '@/lib/crypto'
import { storage } from '@/lib/storage'
import type { PublishPayload } from './api'
import type { CampaignType, Category } from './constants'
import { buildRedactionLog } from './redaction'
import type { Decisions } from './redaction'
import type { PiiSpan } from './schemas'

/**
 * A campaign being written. It lives on this device, encrypted, until it is sent (plan 3.4.8).
 * The text the person writes (`title`, `body`) is private. Only the `public*` fields, which
 * are filled in after she has reviewed every suggestion, are ever sent out.
 */
export interface CampaignDraft {
  id: string
  createdAt: string
  updatedAt: string
  /** Furthest step reached, 1 to 6. */
  step: number
  /** Set once the server has the campaign, so an edit updates it instead of making another. */
  campaignId: string | null
  /** The private report this started from. Only the server keeps this link. */
  sourceReportId: string | null
  type: CampaignType | ''
  category: Category | ''
  language: 'am' | 'en'

  /** As written: may contain names and numbers. Never sent. */
  title: string
  body: string

  /** The redaction review: what was found, in the exact text it was found in, and what she decided. */
  review: { title: string; body: string; spans: { title: PiiSpan[]; body: PiiSpan[] } } | null
  decisions: Decisions

  /** The result of the review. This is all that is published. */
  publicTitle: string
  publicBody: string

  /** Pictures after blurring. The originals are never kept. */
  images: Array<{ id: string; dataUrl: string }>

  identity: 'anonymous' | 'alias'
  includeImages: boolean
  target: string
  consents: { public: boolean; moderation: boolean; withdraw: boolean }
}

export function emptyCampaignDraft(id: string): CampaignDraft {
  const now = new Date().toISOString()
  return {
    id,
    createdAt: now,
    updatedAt: now,
    step: 1,
    campaignId: null,
    sourceReportId: null,
    type: '',
    category: '',
    language: 'am',
    title: '',
    body: '',
    review: null,
    decisions: {},
    publicTitle: '',
    publicBody: '',
    images: [],
    identity: 'anonymous',
    includeImages: false,
    target: '',
    consents: { public: false, moderation: false, withdraw: false },
  }
}

const key = (id: string) => `campaign:${id}`

export async function saveCampaignDraft(draft: CampaignDraft): Promise<void> {
  const stored = await encrypt(
    JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }),
    await getDeviceKey(),
  )
  await storage.set('drafts', key(draft.id), stored)
}

export async function loadCampaignDraft(id: string): Promise<CampaignDraft | null> {
  const stored = await storage.get<Encrypted>('drafts', key(id))
  if (!stored) return null
  try {
    return {
      ...emptyCampaignDraft(id),
      ...(JSON.parse(await decrypt(stored, await getDeviceKey())) as Partial<CampaignDraft>),
      id,
    }
  } catch {
    return null
  }
}

export async function listCampaignDrafts(): Promise<CampaignDraft[]> {
  const ids = (await storage.keys('drafts'))
    .filter((item) => item.startsWith('campaign:'))
    .map((item) => item.slice(9))
  const drafts = await Promise.all(ids.map(loadCampaignDraft))
  return drafts
    .filter((item): item is CampaignDraft => item !== null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export const deleteCampaignDraft = (id: string) => storage.delete('drafts', key(id))

/** True once the draft is complete enough to send. */
export const isReadyToPublish = (draft: CampaignDraft): boolean =>
  Boolean(draft.type && draft.category && draft.publicTitle.trim() && draft.publicBody.trim()) &&
  draft.consents.public &&
  draft.consents.moderation &&
  draft.consents.withdraw

/**
 * Builds what is sent to publish. It is written as a whitelist on purpose: it reads ONLY the
 * `public*` fields and the choices made in the flow. It never reads `title`, `body`, the
 * review's source text or the spans, so a detail the person did not redact cannot slip out
 * through a forgotten field (plan 3.4.9). Images go separately and only if she chose to.
 */
export function buildPublishPayload(draft: CampaignDraft): PublishPayload | null {
  if (!isReadyToPublish(draft) || !draft.type || !draft.category) return null
  const log = draft.review
    ? [
        ...buildRedactionLog('title', draft.review.spans.title, draft.decisions),
        ...buildRedactionLog('body', draft.review.spans.body, draft.decisions),
      ]
    : []
  return {
    type: draft.type,
    category: draft.category,
    language: draft.language,
    title: draft.publicTitle.trim(),
    body: draft.publicBody.trim(),
    redactionLog: log,
    identity: draft.identity,
    includeMedia: draft.includeImages && draft.images.length > 0,
    targetInstitution: draft.target.trim(),
    consents: { public: true, moderation: true, withdraw: true },
    sourceReportId: draft.sourceReportId,
  }
}
