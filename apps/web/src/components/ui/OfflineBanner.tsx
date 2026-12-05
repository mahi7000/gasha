import { WifiOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { Icon } from './Icon'

/** Calm, not alarming: lavender-soft with plum text (guide principle 4). */
export function OfflineBanner() {
  const { t } = useTranslation()
  const online = useOnlineStatus()
  if (online) return null
  return (
    <div
      role="status"
      className="flex items-center gap-2 bg-lavender-soft px-5 py-2 text-small text-plum"
    >
      <Icon icon={WifiOff} size="inline" className="text-plum-muted" />
      <span>{t('ui.offline.message')}</span>
    </div>
  )
}
