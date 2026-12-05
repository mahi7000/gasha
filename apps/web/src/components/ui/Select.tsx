import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import { FieldShell, controlClasses, describedBy } from './Field'
import type { FieldProps } from './Field'
import { Icon } from './Icon'

interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'id'>, FieldProps {
  id?: string
  options: ReadonlyArray<{ value: string; label: string }>
}

/** A native select (best on phones: the system picker), styled like the other fields. */
export function Select({
  id,
  label,
  optional,
  helper,
  error,
  className,
  options,
  ...rest
}: SelectProps) {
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
      <div className="relative">
        <select
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, { helper, error })}
          className={cn(controlClasses(Boolean(error)), 'h-13 appearance-none pe-11')}
          {...rest}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon
          icon={ChevronDown}
          size="inline"
          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-plum-muted"
        />
      </div>
    </FieldShell>
  )
}
