import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Icon sizes from the Styling Guide 5.1: inline 20, button / tab bar 24, empty state 32, feature header 48. */
export const ICON_SIZES = { badge: 14, inline: 20, button: 24, empty: 32, feature: 48 } as const
export type IconSize = keyof typeof ICON_SIZES

interface IconProps {
  icon: LucideIcon
  size?: IconSize
  className?: string
  /** Set only for an icon that stands alone; otherwise it is hidden from screen readers. */
  label?: string
}

/** The only way icons are rendered, so stroke and size rules (guide 5.1) live in one place. */
export function Icon({ icon: LucideComponent, size = 'inline', className, label }: IconProps) {
  const px = ICON_SIZES[size]
  return (
    <LucideComponent
      width={px}
      height={px}
      strokeWidth={px >= 48 ? 1.5 : 1.75}
      className={cn('shrink-0', className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
    />
  )
}
