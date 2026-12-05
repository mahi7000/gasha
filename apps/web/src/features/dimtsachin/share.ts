import type { TFunction } from 'i18next'
import { toast } from '@/components/ui/Toast'
import { copyText } from '@/lib/clipboard'

/**
 * Shares a campaign as a card with the title and the count and nothing else: no creator,
 * no evidence, no text of the report (FR-DIM-16). The link opens the same public page.
 */
export async function shareCampaign(id: string, title: string, count: number, t: TFunction) {
  const text = t('dimtsachin.share.text', { title, count })
  const url = `${window.location.origin}/dimtsachin/${encodeURIComponent(id)}`
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url })
    } catch {
      // The person closed the share sheet: nothing to do.
    }
    return
  }
  if (await copyText(`${text}\n${url}`)) toast.success(t('common.copied'))
  else toast.error(t('errors.copyFailed'))
}
