import { useState } from 'react'
import { LogOut, Smartphone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PinSheet } from '@/components/safety/PinSheet'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/Toast'
import { Toggle } from '@/components/ui/Toggle'
import { useRevokeAllSessions, useRevokeSession, useSessions } from '@/features/settings/sessions'
import { requestMotionPermission } from '@/hooks/useQuickExit'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { signOut } from '@/lib/auth'
import { useAppLockStore } from '@/store/appLock'
import { usePrefsStore } from '@/store/prefs'
import { cn } from '@/utils/cn'

const IDLE_MINUTES = [1, 5, 15, 30] as const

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

/** App lock, quick exit options and the devices signed in to the account (FR-AUTH-05/07). */
export default function SecuritySettings() {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const enabled = useAppLockStore((state) => state.enabled)
  const idleTimeoutMs = usePrefsStore((state) => state.idleTimeoutMs)
  const setIdleTimeoutMs = usePrefsStore((state) => state.setIdleTimeoutMs)
  const shakeToExit = usePrefsStore((state) => state.shakeToExit)
  const setShakeToExit = usePrefsStore((state) => state.setShakeToExit)
  const sessions = useSessions()
  const revoke = useRevokeSession()
  const revokeAll = useRevokeAllSessions()
  const [pinMode, setPinMode] = useState<'change' | 'disable' | null>(null)
  const [signingOutAll, setSigningOutAll] = useState(false)

  const toggleShake = async (on: boolean) => {
    if (on && !(await requestMotionPermission())) {
      toast.error(t('security.quickExit.denied'))
      return
    }
    setShakeToExit(on)
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <Section id="sec-lock" title={t('security.lock.title')}>
        {enabled ? (
          <>
            <Badge tone="success">{t('security.lock.on')}</Badge>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setPinMode('change')}>
                {t('security.pin.change')}
              </Button>
              <Button variant="danger" onClick={() => setPinMode('disable')}>
                {t('security.pin.disable')}
              </Button>
            </div>
            <RadioGroup
              legend={t('security.lock.idle')}
              name="idle"
              value={String(Math.round(idleTimeoutMs / 60_000))}
              onChange={(value) => setIdleTimeoutMs(Number(value) * 60_000)}
              options={IDLE_MINUTES.map((minutes) => ({
                value: String(minutes),
                label: t('security.lock.minutes', { count: minutes }),
              }))}
            />
          </>
        ) : (
          <>
            <p className="text-body text-plum-muted">{t('security.lock.off')}</p>
            <Link to="/app-lock" className={cn(buttonClasses(), 'self-start')}>
              {t('security.lock.turnOn')}
            </Link>
          </>
        )}
        <Toggle
          checked={false}
          onChange={() => undefined}
          disabled
          description={t('security.lock.biometricSoon')}
        >
          {t('security.lock.biometric')}
        </Toggle>
      </Section>

      <Section id="sec-exit" title={t('security.quickExit.title')}>
        <Toggle
          checked={shakeToExit}
          onChange={(on) => void toggleShake(on)}
          description={t('security.quickExit.shakeHint')}
        >
          {t('security.quickExit.shake')}
        </Toggle>
      </Section>

      <Section id="sec-sessions" title={t('security.sessions.title')}>
        <p className="text-small text-plum-muted">{t('security.sessions.hint')}</p>
        {sessions.isPending ? <Skeleton className="h-24 w-full rounded-card" /> : null}
        {sessions.isError ? <ErrorState onRetry={() => void sessions.refetch()} /> : null}
        {sessions.data ? (
          <ul className="flex flex-col gap-2">
            {sessions.data.map((session) => (
              <li
                key={session.id}
                className="flex items-center gap-3 rounded-btn border border-line p-3"
              >
                <Icon icon={Smartphone} size="button" className="shrink-0 text-plum-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-body">{session.device}</p>
                  <p className="tabular text-small text-plum-muted">
                    {formatDate(new Date(session.lastActive), language, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                  {session.current ? (
                    <Badge className="mt-1">{t('security.sessions.thisDevice')}</Badge>
                  ) : null}
                </div>
                {session.current ? null : (
                  <Button
                    variant="danger"
                    loading={revoke.isPending && revoke.variables === session.id}
                    onClick={() => revoke.mutate(session.id)}
                  >
                    {t('security.sessions.signOut')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        <Button
          variant="danger"
          icon={LogOut}
          onClick={() => setSigningOutAll(true)}
          className="self-start"
        >
          {t('security.sessions.signOutAll')}
        </Button>
      </Section>

      <Card tone="peach">
        <p className="text-small">{t('security.footer')}</p>
      </Card>

      <PinSheet
        mode={pinMode ?? 'change'}
        open={pinMode !== null}
        onClose={() => setPinMode(null)}
      />
      <ConfirmDialog
        open={signingOutAll}
        onClose={() => setSigningOutAll(false)}
        title={t('security.sessions.confirmTitle')}
        description={t('security.sessions.confirmBody')}
        confirmLabel={t('security.sessions.signOutAll')}
        destructive
        onConfirm={async () => {
          await revokeAll.mutateAsync()
          await signOut()
        }}
      />
    </div>
  )
}
