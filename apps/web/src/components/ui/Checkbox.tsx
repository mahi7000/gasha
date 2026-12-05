import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> {
  id?: string
  children: ReactNode
  error?: string
}

/** 48px-tall tap row around a 24px box. The native input stays, so keyboard and forms work. */
export function Checkbox({ id, children, className, error, ...rest }: CheckboxProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <label
      htmlFor={fieldId}
      className={cn('flex min-h-12 cursor-pointer items-start gap-3 py-2', className)}
    >
      <span className="relative mt-px inline-flex size-6 shrink-0">
        <input
          id={fieldId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          className={cn(
            'peer size-6 cursor-pointer appearance-none rounded-md border-2 bg-surface transition-colors duration-150',
            'checked:border-action checked:bg-action disabled:cursor-not-allowed disabled:opacity-45',
            error ? 'border-danger' : 'border-plum-muted',
          )}
          {...rest}
        />
        <Check
          width={16}
          height={16}
          strokeWidth={3}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-auto text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className="text-body text-plum">{children}</span>
    </label>
  )
}
