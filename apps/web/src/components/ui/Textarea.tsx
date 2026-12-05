import { useId, useState } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { FieldShell, controlClasses, describedBy } from './Field'
import type { FieldProps } from './Field'

interface TextareaProps extends Omit<ComponentPropsWithRef<'textarea'>, 'id'>, FieldProps {
  id?: string
}

/** With `maxLength`, shows a live counter right-aligned under the field (guide 6.5). */
export function Textarea({
  id,
  label,
  optional,
  helper,
  error,
  className,
  maxLength,
  value,
  defaultValue,
  onChange,
  rows = 5,
  ...rest
}: TextareaProps) {
  const { t } = useTranslation()
  const autoId = useId()
  const fieldId = id ?? autoId
  const [uncontrolledLength, setUncontrolledLength] = useState(String(defaultValue ?? '').length)
  const current = value !== undefined ? String(value).length : uncontrolledLength

  const counter =
    maxLength !== undefined ? (
      <span className="tabular shrink-0 text-small text-plum-muted" aria-hidden="true">
        {t('ui.counter', { current, max: maxLength })}
      </span>
    ) : null

  return (
    <FieldShell
      id={fieldId}
      label={label}
      optional={optional}
      helper={helper}
      error={error}
      className={className}
      footerEnd={counter}
    >
      <textarea
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          setUncontrolledLength(event.currentTarget.value.length)
          onChange?.(event)
        }}
        className={cn(controlClasses(Boolean(error)), 'min-h-32 resize-y py-3')}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, { helper, error })}
        {...rest}
      />
    </FieldShell>
  )
}
