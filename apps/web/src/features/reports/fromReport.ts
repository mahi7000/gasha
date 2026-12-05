import { saveDraft } from './drafts'
import { emptyDraft } from './schemas'
import type { Report } from './schemas'

/**
 * "Edit" on a report that was already sent: a draft with its content, opened at the
 * review step. Saving it updates the same report instead of making a new one.
 * (A voice note stays on the server; recording a new one replaces it.)
 */
export async function createDraftFromReport(report: Report): Promise<string> {
  const draft = {
    ...emptyDraft(crypto.randomUUID()),
    reportId: report.id,
    step: 6,
    incidentType: report.incidentType,
    channel: report.channel,
    whenKind: report.whenKind,
    date: report.date,
    time: report.time,
    dateTo: report.dateTo,
    involvedKind: report.involvedKind,
    involvedDetail: report.involvedDetail,
    description: report.description,
    timeline: report.timeline,
    impactKinds: report.impactKinds,
    impactNote: report.impactNote,
    outcomeKinds: report.outcomeKinds,
    outcomeNote: report.outcomeNote,
  }
  await saveDraft(draft)
  return draft.id
}
