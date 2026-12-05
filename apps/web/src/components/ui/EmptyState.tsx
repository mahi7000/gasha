import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  /** One action only (guide 6.8). */
  action?: ReactNode
  className?: string
}

/** One 32px line icon in a peach circle, a short title, one sentence, one action. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-10 text-center', className)}>
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-peach text-plum-muted">
        <Icon icon={icon} size="empty" />
      </span>
      <h2>{title}</h2>
      {description ? <p className="max-w-[32ch] text-body text-plum-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
