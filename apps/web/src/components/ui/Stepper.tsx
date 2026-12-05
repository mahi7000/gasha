import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

interface StepperProps {
  /** 1-based index of the current step. */
  current: number
  total: number
  className?: string
}

/** Progress through a multi-step wizard, for example the 6-step report (guide 6.7). */
export function Stepper({ current, total, className }: StepperProps) {
  const { t } = useTranslation()
  const label = t('ui.stepper.label', { current, total })
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="tabular text-label text-plum-muted">{label}</p>
      <ol className="flex gap-1.5" aria-label={label}>
        {Array.from({ length: total }, (_, index) => (
          <li
            key={index}
            aria-current={index + 1 === current ? 'step' : undefined}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-200',
              index + 1 <= current ? 'bg-magenta' : 'bg-magenta-soft',
            )}
          />
        ))}
      </ol>
    </div>
  )
}
