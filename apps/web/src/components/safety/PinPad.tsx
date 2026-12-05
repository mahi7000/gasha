import { useEffect } from 'react'
import { Delete } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/utils/cn'

interface PinPadProps {
  length: number
  value: string
  onChange: (value: string) => void
  /** Called once when `length` digits have been entered. */
  onComplete?: (value: string) => void
  disabled?: boolean
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const keyClass =
  'inline-flex h-16 items-center justify-center rounded-full border border-line bg-surface font-display text-h1 text-plum ' +
  'transition duration-150 hover:bg-peach motion-safe:active:scale-95 disabled:cursor-not-allowed disabled:opacity-45'

/** Big touch targets, dots that never reveal the digits, and hardware keyboard support. */
export function PinPad({ length, value, onChange, onComplete, disabled }: PinPadProps) {
  const { t } = useTranslation()

  const press = (digit: string) => {
    if (disabled || value.length >= length) return
    const next = value + digit
    onChange(next)
    if (next.length === length) onComplete?.(next)
  }
  const erase = () => {
    if (!disabled) onChange(value.slice(0, -1))
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) press(event.key)
      else if (event.key === 'Backspace') erase()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="mx-auto flex w-full max-w-[280px] flex-col items-center gap-8">
      <div
        role="img"
        aria-label={t('pin.progress', { filled: value.length, total: length })}
        className="flex gap-3"
      >
        {Array.from({ length }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              'size-3.5 rounded-full border-2 transition-colors duration-150',
              index < value.length ? 'border-action bg-action' : 'border-plum-muted',
            )}
          />
        ))}
      </div>
      <div className="grid w-full grid-cols-3 gap-3">
        {KEYS.map((digit) => (
          <button
            key={digit}
            type="button"
            className={keyClass}
            disabled={disabled}
            onClick={() => press(digit)}
          >
            {digit}
          </button>
        ))}
        <span aria-hidden="true" />
        <button type="button" className={keyClass} disabled={disabled} onClick={() => press('0')}>
          {'0'}
        </button>
        <button
          type="button"
          className={cn(
            keyClass,
            'border-transparent bg-transparent text-plum-muted hover:bg-peach',
          )}
          disabled={disabled || value.length === 0}
          onClick={erase}
          aria-label={t('pin.delete')}
        >
          <Icon icon={Delete} size="button" />
        </button>
      </div>
    </div>
  )
}
