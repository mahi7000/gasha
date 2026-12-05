import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { IconTile } from '@/components/ui/IconTile'
import { useCountdown } from '@/hooks/useCountdown'
import { signOut } from '@/lib/auth'
import { MAX_ATTEMPTS, PIN_LENGTH, useAppLockStore } from '@/store/appLock'
import { PinPad } from './PinPad'

/** Covers the whole app while locked. Wrong tries are limited, with a short cool-down. */
export function LockScreen() {
  const { t } = useTranslation()
  const unlock = useAppLockStore((state) => state.unlock)
  const failedAttempts = useAppLockStore((state) => state.failedAttempts)
  const cooldownUntil = useAppLockStore((state) => state.cooldownUntil)
  const secondsLeft = useCountdown(cooldownUntil)
  const [pin, setPin] = useState('')
  const [wrong, setWrong] = useState(false)
  const [showForgot, setShowForgot] = useState(false)

  const submit = async (value: string) => {
    const ok = await unlock(value)
    if (!ok) {
      setWrong(true)
      setPin('')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-title"
      className="fixed inset-0 z-[60] flex flex-col items-center overflow-y-auto bg-cream px-5 pb-8 pt-safe"
    >
      <div className="my-auto flex w-full max-w-sm flex-col items-center gap-6 py-8 text-center">
        <IconTile icon={Lock} />
        <div>
          <h1 id="lock-title">{t('lock.title')}</h1>
          <p className="mt-1 text-body text-plum-muted">{t('lock.subtitle')}</p>
        </div>
        <PinPad
          length={PIN_LENGTH}
          value={pin}
          onChange={(v) => {
            setPin(v)
            setWrong(false)
          }}
          onComplete={submit}
          disabled={secondsLeft > 0}
        />
        <p role="alert" className="min-h-6 text-small text-danger-text">
          {secondsLeft > 0
            ? t('lock.cooldown', { seconds: secondsLeft })
            : wrong
              ? t('lock.wrongPin', { count: MAX_ATTEMPTS - failedAttempts })
              : null}
        </p>
        {showForgot ? (
          <div className="flex flex-col items-center gap-2">
            <p className="text-small text-plum-muted">{t('lock.signOutHint')}</p>
            <Button variant="danger" onClick={() => void signOut()}>
              {t('lock.signOut')}
            </Button>
          </div>
        ) : (
          <Button variant="ghost" onClick={() => setShowForgot(true)}>
            <Icon icon={Lock} size="inline" />
            {t('lock.forgot')}
          </Button>
        )}
      </div>
    </div>
  )
}
