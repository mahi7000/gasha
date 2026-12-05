import { Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Icon } from '@/components/ui/Icon'

/**
 * "Votes show solidarity and request attention. They do not decide whether an
 * allegation is true." Must appear wherever votes are shown (FR-DIM-12). Built
 * now so Phase 3 screens reuse the exact same wording.
 */
export function SolidarityNotice({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <p role="note" className={cn('flex items-start gap-2 text-small text-plum-muted', className)}>
      <Icon icon={Info} size="inline" className="mt-0.5" />
      <span>{t('ui.solidarity.notice')}</span>
    </p>
  )
}
