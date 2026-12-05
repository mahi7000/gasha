import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

/** Peach shimmer block. Loading content areas use these, never spinners (guide 6.8). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton-shimmer rounded-btn', className)} />
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-4', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

/** Wrap a group of skeletons so screen readers hear "Loading" once. */
export function SkeletonGroup({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{t('ui.skeleton.loading')}</span>
      {children}
    </div>
  )
}
