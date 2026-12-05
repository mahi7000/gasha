import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'
import { FieldShell, controlClasses, describedBy } from './Field'
import type { FieldProps } from './Field'

interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'id'>, FieldProps {
  id?: string
  /** Extra classes for the <input> itself (the className prop styles the wrapper). */
  inputClassName?: string
}

/** Works with react-hook-form's register() because the ref is passed straight through (React 19). */
export function Input({
  id,
  label,
  optional,
  helper,
  error,
  className,
  inputClassName,
  ...rest
}: InputProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell
      id={fieldId}
      label={label}
      optional={optional}
      helper={helper}
      error={error}
      className={className}
    >
      <input
        id={fieldId}
        className={cn(controlClasses(Boolean(error)), 'min-h-13', inputClassName)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, { helper, error })}
        {...rest}
      />
    </FieldShell>
  )
}
