import { useState } from 'react'
import { Bell, Smartphone } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { Toggle } from '@/components/ui/Toggle'
import { usePreferences, useSetPreferences } from '@/features/notifications/hooks'
import { disablePush, enablePush, getPushState } from '@/features/notifications/push'
import type { PushState } from '@/features/notifications/push'
import { NOTIFICATION_TYPES } from '@/features/notifications/schemas'
import { errorMessage } from '@/lib/api/client'

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
    >
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

/** Push permission (asked only after a tap, with the reason first), one switch per kind of update, and quiet hours (FR-NOTIF-01/04). */
export default function NotificationSettings() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const preferences = usePreferences()
  const save = useSetPreferences()
  const push = useQuery({ queryKey: ['push-state'], queryFn: getPushState, networkMode: 'always' })
  const [explained, setExplained] = useState(false)

  const change = useMutation({
    mutationFn: (on: boolean): Promise<PushState> => (on ? enablePush() : disablePush()),
    onSuccess: (state) => client.setQueryData(['push-state'], state),
  })

  const prefs = preferences.data
  const state = push.data

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <Section id="n-push" title={t('notifications.push.title')}>
        <p className="text-body text-plum-muted">{t('notifications.push.body')}</p>
        {state === 'ios-browser' ? (
          <Card tone="peach" className="flex items-start gap-3">
            <Icon icon={Smartphone} size="inline" className="mt-1 shrink-0" />
            <p className="text-body">{t('notifications.push.ios')}</p>
          </Card>
        ) : state === 'unsupported' || state === 'no-key' ? (
          <p className="text-body">
            {state === 'no-key'
              ? t('notifications.push.noKey')
              : t('notifications.push.unsupported')}
          </p>
        ) : state === 'denied' ? (
          <p className="text-body">{t('notifications.push.denied')}</p>
        ) : state === 'on' ? (
          <Button
            variant="secondary"
            loading={change.isPending}
            onClick={() => change.mutate(false)}
            className="self-start"
          >
            {t('notifications.push.turnOff')}
          </Button>
        ) : state === 'off' ? (
          explained ? (
            <Button
              icon={Bell}
              loading={change.isPending}
              onClick={() => change.mutate(true)}
              className="self-start"
            >
              {t('notifications.push.allow')}
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-small text-plum-muted">{t('notifications.push.explain')}</p>
              <Button variant="secondary" onClick={() => setExplained(true)} className="self-start">
                {t('notifications.push.continue')}
              </Button>
            </div>
          )
        ) : (
          <Skeleton className="h-10 w-40" />
        )}
        {change.isError ? <ErrorText>{errorMessage(change.error)}</ErrorText> : null}
        <p className="text-small text-plum-muted">{t('notifications.generic')}</p>
      </Section>

      <Section id="n-types" title={t('notifications.types.title')}>
        {prefs ? (
          <div className="divide-y divide-line">
            {NOTIFICATION_TYPES.map((type) => (
              <Toggle
                key={type}
                checked={prefs.types[type] ?? true}
                onChange={(value) =>
                  save.mutate({ ...prefs, types: { ...prefs.types, [type]: value } })
                }
              >
                {t(`notifications.types.${type}.title`)}
              </Toggle>
            ))}
          </div>
        ) : (
          <Skeleton className="h-32 w-full" />
        )}
      </Section>

      <Section id="n-quiet" title={t('notifications.quiet.title')}>
        {prefs ? (
          <>
            <Toggle
              checked={prefs.quietHours.enabled}
              onChange={(value) =>
                save.mutate({ ...prefs, quietHours: { ...prefs.quietHours, enabled: value } })
              }
              description={t('notifications.quiet.hint')}
            >
              {t('notifications.quiet.enable')}
            </Toggle>
            {prefs.quietHours.enabled ? (
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="time"
                  label={t('notifications.quiet.from')}
                  value={prefs.quietHours.from}
                  onChange={(event) =>
                    save.mutate({
                      ...prefs,
                      quietHours: { ...prefs.quietHours, from: event.target.value },
                    })
                  }
                />
                <Input
                  type="time"
                  label={t('notifications.quiet.to')}
                  value={prefs.quietHours.to}
                  onChange={(event) =>
                    save.mutate({
                      ...prefs,
                      quietHours: { ...prefs.quietHours, to: event.target.value },
                    })
                  }
                />
              </div>
            ) : null}
          </>
        ) : (
          <Skeleton className="h-16 w-full" />
        )}
      </Section>

      <Card tone="peach">
        <p className="text-small">{t('notifications.critical')}</p>
      </Card>
    </div>
  )
}
