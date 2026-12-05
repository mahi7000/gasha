import type { ReactNode } from 'react'
import { Info, Lock, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import { IconTile } from '@/components/ui/IconTile'

type SafetyTone = 'info' | 'warning' | 'private'

const tones: Record<SafetyTone, { icon: LucideIcon; tile: 'peach' | 'lavender' }> = {
  info: { icon: Info, tile: 'lavender' },
  warning: { icon: TriangleAlert, tile: 'peach' },
  private: { icon: Lock, tile: 'peach' },
}

interface SafetyBannerProps {
  tone?: SafetyTone
  title?: string
  children: ReactNode
  className?: string
}

/**
 * Quiet inline notice for privacy and safety messages, such as "Only you can
 * see this report" or the screenshot warning. Never a loud red banner.
 */
export function SafetyBanner({ tone = 'info', title, children, className }: SafetyBannerProps) {
  const spec = tones[tone]
  return (
    <div
      role="note"
      className={cn('flex gap-3 rounded-card border border-line bg-surface p-4', className)}
    >
      <IconTile icon={spec.icon} tone={spec.tile} />
      <div className="min-w-0">
        {title ? <p className="text-label text-plum">{title}</p> : null}
        <div className="text-small text-plum-muted">{children}</div>
      </div>
    </div>
  )
}
