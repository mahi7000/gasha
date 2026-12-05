import { useEffect } from 'react'
import { Bell, BellOff, CheckCheck, Info } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { useMarkAllRead, useMarkRead, useNotifications } from '@/features/notifications/hooks'
import { getPushState } from '@/features/notifications/push'
import type { AppNotification } from '@/features/notifications/schemas'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { cn } from '@/utils/cn'

/** Where a notification leads, if anywhere. */
function destination(item: AppNotification): string | null {
  const campaignId = item.payload.campaignId
  if (typeof campaignId !== 'string') return null
  return item.type === 'status_change' ? '/dimtsachin/mine' : `/dimtsachin/${campaignId}`
}

/** The in-app inbox (FR-NOTIF-03). Details show here, after the app is unlocked; a push message never carries them. */
export default function Notifications() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const inbox = useNotifications()
  const markRead = useMarkRead()
  const markAll = useMarkAllRead()
  const push = useQuery({ queryKey: ['push-state'], queryFn: getPushState, networkMode: 'always' })

  const unread = inbox.data?.filter((item) => item.readAt === null).length ?? 0

  // Reading the inbox counts as seeing it: after a few seconds on screen, everything is marked read.
  const { mutate: markEverything } = markAll
  useEffect(() => {
    if (unread === 0) return
    const timer = window.setTimeout(() => markEverything(), 4000)
    return () => window.clearTimeout(timer)
  }, [unread, markEverything])

  const text = (item: AppNotification) => {
    const status = item.payload.status
    return item.type === 'status_change' && typeof status === 'string'
      ? t(`notifications.status.${status as 'active'}`)
      : t(`notifications.types.${item.type}.body`)
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      {push.data && push.data !== 'on' ? (
        <Card tone="peach" className="flex items-start gap-3">
          <Icon icon={BellOff} size="inline" className="mt-1 shrink-0" />
          <div className="flex flex-col gap-2">
            <p className="text-small">{t('notifications.fallback')}</p>
            <Link
              to="/settings/notifications"
              className={cn(buttonClasses({ variant: 'secondary' }), 'self-start')}
            >
              {t('notifications.openSettings')}
            </Link>
          </div>
        </Card>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-small text-plum-muted">{t('notifications.unread', { count: unread })}</p>
        <Button
          variant="ghost"
          icon={CheckCheck}
          disabled={unread === 0}
          onClick={() => markAll.mutate()}
        >
          {t('notifications.markAll')}
        </Button>
      </div>

      {inbox.isPending ? (
        <SkeletonGroup className="flex flex-col gap-2">
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </SkeletonGroup>
      ) : null}
      {inbox.isError ? <ErrorState onRetry={() => void inbox.refetch()} /> : null}
      {inbox.data && inbox.data.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={t('notifications.empty.title')}
          description={t('notifications.empty.body')}
        />
      ) : null}

      <ul className="flex flex-col gap-2">
        {inbox.data?.map((item) => {
          const to = destination(item)
          const content = (
            <>
              <span className="mt-1 inline-flex size-2.5 shrink-0 rounded-full" aria-hidden="true">
                {item.readAt === null ? (
                  <span className="size-2.5 rounded-full bg-magenta" />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body font-semibold">
                  {t(`notifications.types.${item.type}.title`)}
                  {item.readAt === null ? (
                    <span className="sr-only"> ({t('notifications.new')})</span>
                  ) : null}
                </span>
                <span className="block text-body">{text(item)}</span>
                <span className="tabular block text-small text-plum-muted">
                  {formatDate(new Date(item.createdAt), language, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </span>
            </>
          )
          const rowClass =
            'flex items-start gap-3 rounded-card border border-line bg-surface p-4 text-start'
          return (
            <li key={item.id}>
              {to ? (
                <button
                  type="button"
                  className={cn(rowClass, 'w-full hover:bg-peach')}
                  onClick={() => {
                    if (item.readAt === null) markRead.mutate(item.id)
                    void navigate(to)
                  }}
                >
                  {content}
                </button>
              ) : (
                <div className={rowClass}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>

      <p className="flex items-start gap-2 text-small text-plum-muted">
        <Icon icon={Info} size="inline" className="mt-0.5 shrink-0" />
        {t('notifications.generic')}
      </p>
    </div>
  )
}
