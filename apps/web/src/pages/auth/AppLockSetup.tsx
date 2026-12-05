import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { PinPad } from '@/components/safety/PinPad'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { IconTile } from '@/components/ui/IconTile'
import { PIN_LENGTH, useAppLockStore } from '@/store/appLock'

/** Create a 6-digit PIN, then confirm it. Optional, but recommended on every device. */
export default function AppLockSetup() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setupPin = useAppLockStore((state) => state.setupPin)
  const [first, setFirst] = useState<string | null>(null)
  const [pin, setPin] = useState('')
  const [mismatch, setMismatch] = useState(false)
  const [busy, setBusy] = useState(false)

  const done = () => void navigate('/', { replace: true })

  const complete = async (value: string) => {
    if (first === null) {
      setFirst(value)
      setPin('')
      setMismatch(false)
      return
    }
    if (value !== first) {
      setFirst(null)
      setPin('')
      setMismatch(true)
      return
    }
    setBusy(true)
    await setupPin(value)
    done()
  }

  return (
    <AuthPage language={false}>
      <div className="flex flex-col items-center gap-3 text-center">
        <IconTile icon={ShieldCheck} />
        <h1>{t('auth.appLock.title')}</h1>
        <p className="text-body text-plum-muted">{t('auth.appLock.subtitle')}</p>
        <span className="rounded-full bg-magenta-soft px-3 py-1 text-label text-magenta-strong">
          {t('auth.appLock.recommended')}
        </span>
      </div>

      <h2 className="mb-6 mt-8 text-center">
        {first === null ? t('auth.appLock.createTitle') : t('auth.appLock.confirmTitle')}
      </h2>
      <PinPad
        length={PIN_LENGTH}
        value={pin}
        onChange={setPin}
        onComplete={(value) => void complete(value)}
        disabled={busy}
      />
      <div className="mt-4 flex min-h-6 justify-center">
        {mismatch ? <ErrorText>{t('auth.errors.pinMismatch')}</ErrorText> : null}
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-6 text-center">
        <p className="text-small text-plum-muted">{t('auth.appLock.biometricNote')}</p>
        <Button variant="ghost" fullWidth disabled={busy} onClick={done}>
          {t('auth.appLock.skip')}
        </Button>
      </div>
    </AuthPage>
  )
}
