import { cn } from '@/utils/cn'

interface ProgressBarProps {
  value: number
  max?: number
  /** Accessible name, for example "Petition signatures". */
  label: string
  className?: string
}

/** 6px bar, magenta fill on a magenta-soft track (guide 6.7). */
export function ProgressBar({ value, max = 100, label, className }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max === 0 ? 0 : (clamped / max) * 100
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-magenta-soft', className)}
    >
      <div
        className="h-full rounded-full bg-magenta transition-[width] duration-200 ease-enter"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

interface MilestonesProps {
  reached: number
  total: number
  /** Accessible summary, for example "2 of 5 milestones reached". */
  label: string
  className?: string
}

/** Row of dots: reached = filled magenta, next = outlined, later = line (guide 6.7). */
export function Milestones({ reached, total, label, className }: MilestonesProps) {
  return (
    <div role="img" aria-label={label} className={cn('flex items-center gap-2', className)}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cn(
            'size-2.5 rounded-full',
            index < reached && 'bg-magenta',
            index === reached && 'border-2 border-magenta',
            index > reached && 'bg-line',
          )}
        />
      ))}
    </div>
  )
}
