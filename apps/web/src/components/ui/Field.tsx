import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

export interface FieldProps {
  label: string
  /** Shows "(optional)" next to the label. */
  optional?: boolean
  helper?: string
  error?: string
}

interface FieldShellProps extends FieldProps {
  id: string
  className?: string
  /** Rendered to the right, under the control (e.g. the textarea character counter). */
  footerEnd?: ReactNode
  children: ReactNode
}

/** Error line with the circle-alert icon. Text uses danger-text so it passes 4.5:1 (see contrast:check). */
export function ErrorText({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-small text-danger-text">
      <Icon icon={CircleAlert} size="inline" className="mt-0.5 text-danger" />
      <span>{children}</span>
    </p>
  )
}

export const helperId = (id: string) => `${id}-helper`
export const errorId = (id: string) => `${id}-error`

/**
 * Label above the control, always visible (never placeholder-only).
 * Helper text in plum-muted; error text with a circle-alert icon (guide 6.5).
 */
export function FieldShell({
  id,
  label,
  optional,
  helper,
  error,
  footerEnd,
  className,
  children,
}: FieldShellProps) {
  const { t } = useTranslation()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-label text-plum">
        {label}
        {optional ? <span className="ms-1.5 text-plum-muted">{t('ui.input.optional')}</span> : null}
      </label>
      {children}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {error ? (
            <ErrorText id={errorId(id)}>{error}</ErrorText>
          ) : helper ? (
            <p id={helperId(id)} className="text-small text-plum-muted">
              {helper}
            </p>
          ) : null}
        </div>
        {footerEnd}
      </div>
    </div>
  )
}

export function describedBy(id: string, { helper, error }: Pick<FieldProps, 'helper' | 'error'>) {
  if (error) return errorId(id)
  if (helper) return helperId(id)
  return undefined
}

/** Shared control styling: white surface, 1px line border, 52px, 12px radius, magenta focus (guide 6.5). */
export const controlClasses = (invalid: boolean) =>
  cn(
    'w-full rounded-btn border bg-surface px-4 text-body text-plum transition-colors duration-150',
    'placeholder:text-plum-muted focus:outline-none focus:ring-[3px] focus:ring-magenta-soft',
    'disabled:cursor-not-allowed disabled:opacity-45',
    invalid ? 'border-danger focus:border-danger' : 'border-line focus:border-magenta',
  )
