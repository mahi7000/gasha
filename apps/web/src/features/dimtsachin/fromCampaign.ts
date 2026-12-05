import { emptyCampaignDraft, saveCampaignDraft } from './draft'
import { pickText } from './schemas'
import type { Campaign } from './schemas'

/**
 * "Edit and resubmit" for a campaign the moderator sent back: a draft with its public text, opened
 * at the message step. Because the words may change, the privacy review runs again before it can go.
 */
export async function createDraftFromCampaign(campaign: Campaign): Promise<string> {
  const language = campaign.title.am ? 'am' : 'en'
  const title = pickText(campaign.title, language)
  const body = pickText(campaign.body, language)
  const draft = {
    ...emptyCampaignDraft(crypto.randomUUID()),
    campaignId: campaign.id,
    step: 3,
    type: campaign.type,
    category: campaign.category,
    language,
    title,
    body,
    publicTitle: title,
    publicBody: body,
    target: campaign.targetInstitution ?? '',
    identity: campaign.creatorLabel ? 'alias' : 'anonymous',
  } as const
  await saveCampaignDraft({ ...draft })
  return draft.id
}

export type { Campaign }
