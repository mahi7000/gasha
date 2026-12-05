import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { HeartHandshake } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'
import { Spinner } from './Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'vote' | 'danger'

interface StyleOptions {
  variant?: ButtonVariant
  fullWidth?: boolean
  /** Vote button: filled when the user has voted. */
  pressed?: boolean
}

const base =
  'inline-flex items-center justify-center gap-2 text-button font-semibold ' +
  'transition duration-150 hover:brightness-[0.94] motion-safe:active:scale-[0.98] ' +
  'disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:brightness-100 disabled:active:scale-100'

/**
 * Class generator, so links (react-router <Link>) can look exactly like buttons.
 * Primary uses the `action` colour, not bright magenta, so the white label
 * passes 4.5:1 (guide section 11 note; checked by `pnpm contrast:check`).
 */
export function buttonClasses({ variant = 'primary', fullWidth, pressed }: StyleOptions = {}) {
  return cn(
    base,
    fullWidth && 'w-full',
    variant === 'primary' && 'min-h-13 rounded-btn bg-action px-6 text-white',
    variant === 'secondary' &&
      'min-h-12 rounded-btn border border-magenta-strong bg-surface px-6 text-magenta-strong',
    variant === 'ghost' && 'min-h-12 rounded-btn px-4 text-magenta-strong hover:bg-peach',
    variant === 'danger' &&
      'min-h-12 rounded-btn border border-transparent px-5 text-plum hover:border-danger',
    variant === 'vote' &&
      cn(
        'min-h-12 rounded-full border px-5',
        pressed
          ? 'border-action bg-action text-white'
          : 'border-magenta-strong bg-surface text-magenta-strong',
      ),
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleOptions {
  icon?: LucideIcon
  /** Shows a small spinner and blocks repeat taps (guide 6.8). */
  loading?: boolean
  children?: ReactNode
}

export function Button({
  variant = 'primary',
  fullWidth,
  pressed,
  icon,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const leading = loading ? (
    <Spinner />
  ) : variant === 'vote' ? (
    <Icon icon={icon ?? HeartHandshake} size="button" />
  ) : icon ? (
    <Icon icon={icon} size="button" className={variant === 'danger' ? 'text-danger' : undefined} />
  ) : null

  return (
    <button
      type={type}
      className={cn(buttonClasses({ variant, fullWidth, pressed }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-pressed={variant === 'vote' ? Boolean(pressed) : undefined}
      {...rest}
    >
      {leading}
      {children}
    </button>
  )
}
