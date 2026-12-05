import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { BadgeCheck, CircleCheck, Clock, Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

export type BadgeTone =
  'neutral' | 'verified' | 'success' | 'stale' | 'low' | 'medium' | 'high' | 'critical'

/** Colour is always paired with an icon and a text label, never alone (guide 10). */
const tones: Record<BadgeTone, { icon: LucideIcon; iconClass: string }> = {
  neutral: { icon: Info, iconClass: 'text-plum-muted' },
  verified: { icon: BadgeCheck, iconClass: 'text-success' },
  success: { icon: CircleCheck, iconClass: 'text-success' },
  stale: { icon: Clock, iconClass: 'text-amber' },
  low: { icon: Info, iconClass: 'text-info' },
  medium: { icon: TriangleAlert, iconClass: 'text-amber' },
  high: { icon: TriangleAlert, iconClass: 'text-danger' },
  critical: { icon: OctagonAlert, iconClass: 'text-danger' },
}

interface BadgeProps {
  tone?: BadgeTone
  icon?: LucideIcon
  children: ReactNode
  className?: string
}

/** 24px tall status badge: 14px icon plus label, label always in plum (guide 6.3). */
export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  const spec = tones[tone]
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-small text-plum',
        className,
      )}
    >
      <Icon icon={icon ?? spec.icon} size="badge" className={spec.iconClass} />
      {children}
    </span>
  )
}

/** Severity display for AI Check results (guide 6.4). */
export function SeverityBadge({ level }: { level: 'low' | 'medium' | 'high' | 'critical' }) {
  const { t } = useTranslation()
  return <Badge tone={level}>{t(`ui.severity.${level}`)}</Badge>
}
