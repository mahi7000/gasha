import { useState } from 'react'
import type { ReactNode } from 'react'
import { Lock, ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconTile } from '@/components/ui/IconTile'
import { useCountdown } from '@/hooks/useCountdown'
import { MAX_ATTEMPTS, PIN_LENGTH, useAppLockStore } from '@/store/appLock'
import { useSensitiveDraft } from '@/store/sensitive'
import { PinPad } from './PinPad'

/** How long a correct PIN keeps a private area open. Locking the app or Quick Exit ends it at once. */
const OPEN_FOR_MS = 5 * 60 * 1000

interface ReauthGateProps {
  /** Key for remembering that this area was opened, so each area asks on its own. */
  area: string
  title: string
  description: string
  children: ReactNode
}

/**
 * Asks for the app-lock PIN again before something private opens (FR-REP-08). Without
 * a PIN there is nothing to check against, so it asks the person to set one up first.
 */
export function ReauthGate({ area, title, description, children }: ReauthGateProps) {
  const { t } = useTranslation()
  const enabled = useAppLockStore((state) => state.enabled)
  const verify = useAppLockStore((state) => state.verify)
  const failedAttempts = useAppLockStore((state) => state.failedAttempts)
  const cooldownUntil = useAppLockStore((state) => state.cooldownUntil)
  const secondsLeft = useCountdown(cooldownUntil)
  const [openedAt, setOpenedAt] = useSensitiveDraft(`reauth.${area}`, 0)
  const [pin, setPin] = useState('')
  const [wrong, setWrong] = useState(false)

  // eslint-disable-next-line react-hooks/purity -- a clock read to expire the pass, not render output
  const open = openedAt > 0 && Date.now() - openedAt < OPEN_FOR_MS
  if (open) return <>{children}</>

  if (!enabled) {
    return (
      <Card className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
        <IconTile icon={ShieldAlert} />
        <h2>{t('gate.noPin.title')}</h2>
        <p className="text-body text-plum-muted">{t('gate.noPin.body')}</p>
        <Link to="/app-lock" className={buttonClasses({ fullWidth: true })}>
          {t('gate.noPin.action')}
        </Link>
      </Card>
    )
  }

  const submit = async (value: string) => {
    if (await verify(value)) setOpenedAt(Date.now())
    else {
      setWrong(true)
      setPin('')
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-6 text-center">
      <IconTile icon={Lock} />
      <div>
        <h2>{title}</h2>
        <p className="mt-1 text-body text-plum-muted">{description}</p>
      </div>
      <PinPad
        length={PIN_LENGTH}
        value={pin}
        onChange={(value) => {
          setPin(value)
          setWrong(false)
        }}
        onComplete={(value) => void submit(value)}
        disabled={secondsLeft > 0}
      />
      <p role="alert" className="min-h-6 text-small text-danger-text">
        {secondsLeft > 0
          ? t('lock.cooldown', { seconds: secondsLeft })
          : wrong
            ? t('lock.wrongPin', { count: MAX_ATTEMPTS - failedAttempts })
            : null}
      </p>
    </div>
  )
}
