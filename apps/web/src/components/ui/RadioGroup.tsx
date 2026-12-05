import { useId } from 'react'
import { cn } from '@/utils/cn'

export interface RadioOption {
  value: string
  label: string
  description?: string
}

interface RadioGroupProps {
  legend: string
  name: string
  options: RadioOption[]
  value: string | undefined
  onChange: (value: string) => void
  className?: string
}

/** Native radios in a fieldset, so arrow-key navigation and screen reader grouping come for free. */
export function RadioGroup({ legend, name, options, value, onChange, className }: RadioGroupProps) {
  const groupId = useId()
  return (
    <fieldset className={cn('flex flex-col gap-1', className)}>
      <legend className="mb-1 text-label text-plum">{legend}</legend>
      {options.map((option) => {
        const id = `${groupId}-${option.value}`
        return (
          <label
            key={option.value}
            htmlFor={id}
            className="flex min-h-12 cursor-pointer items-start gap-3 rounded-btn py-2"
          >
            <span className="relative mt-px inline-flex size-6 shrink-0">
              <input
                id={id}
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="peer size-6 cursor-pointer appearance-none rounded-full border-2 border-plum-muted bg-surface transition-colors duration-150 checked:border-action"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 m-auto size-3 rounded-full bg-action opacity-0 peer-checked:opacity-100"
              />
            </span>
            <span className="min-w-0">
              <span className="block text-body text-plum">{option.label}</span>
              {option.description ? (
                <span className="block text-small text-plum-muted">{option.description}</span>
              ) : null}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
