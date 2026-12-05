import { saveDraft } from './drafts'
import { DESCRIPTION_LIMIT, INCIDENT_TYPES } from './options'
import type { IncidentType } from './options'
import { emptyDraft } from './schemas'

/**
 * "Save to new report" from AI Check (FR-AI-09): a draft report holding the analysed
 * text and the result. Returns the draft id, so the wizard can open it.
 */
export async function createDraftFromAi(input: {
  text: string
  category: string
  severity: string
}): Promise<string> {
  const incidentType: IncidentType = (INCIDENT_TYPES as readonly string[]).includes(input.category)
    ? (input.category as IncidentType)
    : 'other'
  const draft = {
    ...emptyDraft(crypto.randomUUID()),
    incidentType,
    description: input.text.slice(0, DESCRIPTION_LIMIT),
    aiSummary: { category: input.category, severity: input.severity },
  }
  await saveDraft(draft)
  return draft.id
}
