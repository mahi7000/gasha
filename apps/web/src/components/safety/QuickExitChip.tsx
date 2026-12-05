import { EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { quickExit } from '@/hooks/useQuickExit'
import { cn } from '@/utils/cn'

/** Small plum pill: visible on every sensitive screen, never loud (guide 6.6). */
export function QuickExitChip({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={quickExit}
      aria-label={t('quickExit.aria')}
      className={cn(
        'relative inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-plum px-3.5 text-label text-cream',
        'transition duration-150 hover:brightness-[0.94] before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[""]',
        className,
      )}
    >
      <Icon icon={EyeOff} size="badge" />
      {t('quickExit.label')}
    </button>
  )
}
