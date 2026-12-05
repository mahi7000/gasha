import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

interface IconTileProps {
  icon: LucideIcon
  /** peach for general tiles, lavender for support areas (guide 5.3). */
  tone?: 'peach' | 'lavender'
  className?: string
}

/** 40px rounded square that replaces what an emoji would have been (guide 5.3). */
export function IconTile({ icon, tone = 'peach', className }: IconTileProps) {
  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-btn text-magenta-strong',
        tone === 'peach' ? 'bg-peach' : 'bg-lavender-soft',
        className,
      )}
    >
      <Icon icon={icon} size="inline" />
    </span>
  )
}
