import { CircleAlert, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Button } from './Button'
import { Icon } from './Icon'

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}

/** Plain explanation, a retry button, and never any technical text (guide 6.8). */
export function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  const { t } = useTranslation()
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-10 text-center', className)}>
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-peach text-danger">
        <Icon icon={CircleAlert} size="empty" />
      </span>
      <h2>{title ?? t('ui.error.title')}</h2>
      <p className="max-w-[32ch] text-body text-plum-muted">
        {description ?? t('ui.error.description')}
      </p>
      {onRetry ? (
        <Button variant="secondary" icon={RefreshCw} onClick={onRetry} className="mt-2">
          {t('common.retry')}
        </Button>
      ) : null}
    </div>
  )
}
