import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  icon?: LucideIcon
  children: ReactNode
}

/**
 * Filter chip: pill, 36px tall, line border. Selected = magenta-soft fill with
 * magenta-strong text (guide 6.3). The tap area is padded to 48px with a pseudo-element.
 */
export function Chip({
  selected = false,
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'relative inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 text-label transition-colors duration-150',
        'before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[""]',
        selected
          ? 'border-magenta-soft bg-magenta-soft text-magenta-strong'
          : 'border-line bg-surface text-plum hover:bg-peach',
        className,
      )}
      {...rest}
    >
      {icon ? <Icon icon={icon} size="badge" /> : null}
      {children}
    </button>
  )
}
