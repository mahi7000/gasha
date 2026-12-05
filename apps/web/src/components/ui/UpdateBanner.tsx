import { RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { Icon } from './Icon'

interface UpdateBannerProps {
  visible: boolean
  onUpdate: () => void
  onDismiss: () => void
}

/**
 * Presentational only. Milestone M9 connects it to the service worker through
 * useRegisterSW from "virtual:pwa-register/react" (prompt flow, plan 1.5).
 */
export function UpdateBanner({ visible, onUpdate, onDismiss }: UpdateBannerProps) {
  const { t } = useTranslation()
  if (!visible) return null
  return (
    <div role="status" className="flex items-center gap-2 border-b border-line bg-peach px-5 py-1">
      <Icon icon={RefreshCw} size="inline" className="text-magenta-strong" />
      <span className="min-w-0 flex-1 text-small text-plum">{t('ui.update.message')}</span>
      <Button variant="ghost" onClick={onUpdate} className="px-3">
        {t('ui.update.action')}
      </Button>
      <Button variant="ghost" onClick={onDismiss} className="px-3 text-plum-muted">
        {t('ui.update.dismiss')}
      </Button>
    </div>
  )
}
