import { useTranslation } from 'react-i18next'
import { useCountUp } from '@/hooks/useCountUp'
import { cn } from '@/utils/cn'

interface ScoreRingProps {
  value: number
  /** "onGradient" uses ink on a translucent white track, for the Home hero. */
  variant?: 'default' | 'onGradient'
  /** 128px by default, 96px for compact cards. */
  size?: 'md' | 'sm'
  className?: string
}

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** Thin 6px ring with the number in the display font (guide 6.7). Counts up unless motion is reduced. */
export function ScoreRing({ value, variant = 'default', size = 'md', className }: ScoreRingProps) {
  const { t } = useTranslation()
  const shown = useCountUp(value)
  const onGradient = variant === 'onGradient'
  return (
    <div
      role="img"
      aria-label={t('home.score.label', { value })}
      className={cn('relative shrink-0', size === 'sm' ? 'size-24' : 'size-32', className)}
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="6"
          stroke={onGradient ? 'rgb(255 255 255 / 0.5)' : 'var(--color-line)'}
        />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke={onGradient ? 'var(--color-ink)' : 'var(--color-magenta)'}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - shown / 100)}
        />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          'tabular absolute inset-0 flex items-center justify-center font-display text-display',
          onGradient ? 'text-ink' : 'text-plum',
        )}
      >
        {shown}
      </span>
    </div>
  )
}
