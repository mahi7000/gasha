import { ApiError } from '@/lib/api/client'
import { reportsApi } from './api'
import { deleteDraft, listDrafts, loadVoice } from './drafts'
import { draftToPayload } from './schemas'
import type { ReportDraft, ReportSummary } from './schemas'

/**
 * Sends a finished draft: creates the report, uploads the voice note if there is one,
 * then deletes the local copy. The draft id is the idempotency key, so if this is
 * interrupted and run again it finishes the same report instead of making a second.
 */
export async function sendDraft(draft: ReportDraft): Promise<ReportSummary> {
  const payload = draftToPayload(draft)
  if (!payload) throw new Error('The draft is not complete.')
  const created = draft.reportId
    ? await reportsApi.update(draft.reportId, payload)
    : await reportsApi.create(payload, draft.id)
  if (draft.voiceNote) {
    const audio = await loadVoice(draft.id)
    if (audio) await reportsApi.uploadVoice(created.id, audio)
  }
  await deleteDraft(draft.id)
  return created
}

/** True when the failure is only a missing connection, so the report should wait rather than fail. */
export const isOfflineError = (error: unknown) =>
  !navigator.onLine || (error instanceof ApiError && error.code === 'network')

/**
 * Sends every report that was submitted offline (plan 2.4.4). Stops at the first
 * connection failure and leaves the rest queued; a report the server rejects stays
 * on the device for the person to look at.
 */
export async function flushQueued(): Promise<ReportSummary[]> {
  const sent: ReportSummary[] = []
  for (const draft of (await listDrafts()).filter((item) => item.queued)) {
    try {
      sent.push(await sendDraft(draft))
    } catch (error) {
      if (isOfflineError(error)) break
    }
  }
  return sent
}
