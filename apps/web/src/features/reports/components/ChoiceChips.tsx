import { Chip } from '@/components/ui/Chip'
import { ErrorText } from '@/components/ui/Field'

interface ChoiceChipsProps {
  legend: string
  options: ReadonlyArray<{ value: string; label: string }>
  selected: readonly string[]
  onToggle: (value: string) => void
  error?: string
  helper?: string
}

/** A group of chips to pick one or several answers. The caller decides what toggling means. */
export function ChoiceChips({
  legend,
  options,
  selected,
  onToggle,
  error,
  helper,
}: ChoiceChipsProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-label text-plum">{legend}</legend>
      {helper ? <p className="text-small text-plum-muted">{helper}</p> : null}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option.value}
            selected={selected.includes(option.value)}
            onClick={() => onToggle(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </fieldset>
  )
}
