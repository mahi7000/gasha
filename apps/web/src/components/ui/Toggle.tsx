import { useId } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
  description?: string
  disabled?: boolean
  className?: string
}

/** Switch row: label and optional description on the left, 52x32 switch on the right. */
export function Toggle({
  checked,
  onChange,
  children,
  description,
  disabled,
  className,
}: ToggleProps) {
  const labelId = useId()
  const descriptionId = useId()
  return (
    <div className={cn('flex min-h-12 items-center justify-between gap-4 py-2', className)}>
      <div className="min-w-0">
        <p id={labelId} className="text-body text-plum">
          {children}
        </p>
        {description ? (
          <p id={descriptionId} className="text-small text-plum-muted">
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-8 w-13 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150',
          'disabled:cursor-not-allowed disabled:opacity-45',
          checked ? 'bg-action' : 'bg-plum-muted',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block size-6 rounded-full bg-white shadow-sm transition-transform duration-150',
            checked ? 'translate-x-[1.625rem]' : 'translate-x-1',
          )}
        />
      </button>
    </div>
  )
}
