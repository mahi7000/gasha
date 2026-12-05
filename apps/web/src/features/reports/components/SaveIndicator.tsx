import { Check, CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import type { SaveState } from '../useReportDraft'

/** Quiet "Saved" feedback for autosave (plan 2.4.2). The region is always present, so screen readers hear changes. */
export function SaveIndicator({ state }: { state: SaveState }) {
  const { t } = useTranslation()
  return (
    <p
      role="status"
      aria-live="polite"
      className="flex min-h-6 items-center gap-1.5 text-small text-plum-muted"
    >
      {state === 'saved' ? (
        <>
          <Icon icon={Check} size="badge" className="text-success" />
          {t('reports.saved')}
        </>
      ) : state === 'saving' ? (
        t('reports.saving')
      ) : state === 'error' ? (
        <>
          <Icon icon={CircleAlert} size="badge" className="text-danger" />
          {t('reports.saveFailed')}
        </>
      ) : null}
    </p>
  )
}
