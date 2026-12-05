import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds the subtle peach hover tint. Wrap the card in a link or button yourself. */
  pressable?: boolean
  /** 4px magenta left edge, only for the user's own campaign (guide 6.2). */
  own?: boolean
  /** Alternate peach surface instead of white. */
  tone?: 'surface' | 'peach'
}

/** White surface, 1px line border, 16px radius, 20px padding, no shadow (guide 6.2). */
export function Card({ pressable, own, tone = 'surface', className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-line p-5 transition-colors duration-150',
        tone === 'surface' ? 'bg-surface' : 'bg-peach',
        pressable && 'hover:bg-peach',
        own && 'border-l-4 border-l-magenta',
        className,
      )}
      {...rest}
    />
  )
}
