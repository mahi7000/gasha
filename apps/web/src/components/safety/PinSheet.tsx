import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorText } from '@/components/ui/Field'
import { Sheet } from '@/components/ui/Sheet'
import { useCountdown } from '@/hooks/useCountdown'
import { MAX_ATTEMPTS, PIN_LENGTH, useAppLockStore } from '@/store/appLock'
import { PinPad } from './PinPad'

type Stage = 'current' | 'new' | 'confirm'

interface PinFlowProps {
  mode: 'change' | 'disable'
  onDone: () => void
}

function PinFlow({ mode, onDone }: PinFlowProps) {
  const { t } = useTranslation()
  const verify = useAppLockStore((state) => state.verify)
  const setupPin = useAppLockStore((state) => state.setupPin)
  const disable = useAppLockStore((state) => state.disable)
  const cooldownUntil = useAppLockStore((state) => state.cooldownUntil)
  const secondsLeft = useCountdown(cooldownUntil)
  const [stage, setStage] = useState<Stage>('current')
  const [pin, setPin] = useState('')
  const [first, setFirst] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const complete = async (value: string) => {
    setPin('')
    setError(null)
    if (stage === 'current') {
      if (!(await verify(value))) {
        setError(
          t('lock.wrongPin', { count: MAX_ATTEMPTS - useAppLockStore.getState().failedAttempts }),
        )
        return
      }
      if (mode === 'disable') {
        setBusy(true)
        await disable()
        onDone()
        return
      }
      setStage('new')
    } else if (stage === 'new') {
      setFirst(value)
      setStage('confirm')
    } else if (value !== first) {
      setError(t('auth.errors.pinMismatch'))
      setStage('new')
    } else {
      setBusy(true)
      await setupPin(value)
      onDone()
    }
  }

  const heading =
    stage === 'current'
      ? t('security.pin.current')
      : stage === 'new'
        ? t('auth.appLock.createTitle')
        : t('auth.appLock.confirmTitle')

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-body">{heading}</p>
      <PinPad
        length={PIN_LENGTH}
        value={pin}
        onChange={setPin}
        onComplete={(value) => void complete(value)}
        disabled={busy || secondsLeft > 0}
      />
      <div className="min-h-6">
        {secondsLeft > 0 ? (
          <ErrorText>{t('lock.cooldown', { seconds: secondsLeft })}</ErrorText>
        ) : error ? (
          <ErrorText>{error}</ErrorText>
        ) : null}
      </div>
    </div>
  )
}

interface PinSheetProps {
  mode: 'change' | 'disable'
  open: boolean
  onClose: () => void
}

/** Change or switch off the PIN. The current PIN is always asked for first. */
export function PinSheet({ mode, open, onClose }: PinSheetProps) {
  const { t } = useTranslation()
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={mode === 'change' ? t('security.pin.changeTitle') : t('security.pin.disableTitle')}
    >
      <PinFlow mode={mode} onDone={onClose} />
    </Sheet>
  )
}
