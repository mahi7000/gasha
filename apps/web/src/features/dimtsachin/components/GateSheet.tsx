import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Sheet } from '@/components/ui/Sheet'
import { toast } from '@/components/ui/Toast'
import { DEMO_OTP, MOCKS_ENABLED } from '@/config/demo'
import { authApi } from '@/features/auth/api'
import { errorMessage } from '@/lib/api/client'
import { useSessionStore } from '@/store/session'
import { formatEthiopianPhone, normalizeEthiopianPhone } from '@/utils/phone'
import { usePhoneGate } from '../useGate'

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

function VerifyPhone({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const setUser = useSessionStore((state) => state.setUser)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)

  const request = useMutation({
    mutationFn: (normalised: string) => authApi.requestPhoneVerification(normalised),
    onSuccess: (_result, normalised) => setSentTo(normalised),
  })
  const verify = useMutation({
    mutationFn: () => authApi.verifyPhone(sentTo ?? '', code),
    onSuccess: (user) => {
      setUser(user)
      toast.success(t('dimtsachin.gate.verified'))
      onDone()
    },
  })

  if (!sentTo) {
    return (
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const normalised = normalizeEthiopianPhone(phone)
          setFieldError(normalised ? null : t('auth.errors.phoneInvalid'))
          if (normalised) request.mutate(normalised)
        }}
      >
        <p className="text-body">{t('dimtsachin.gate.verifyBody')}</p>
        <Input
          type="tel"
          inputMode="tel"
          label={t('auth.login.phoneLabel')}
          helper={t('auth.login.phoneHelper')}
          value={phone}
          error={fieldError ?? undefined}
          onChange={(event) => setPhone(event.target.value)}
        />
        {request.isError ? <ErrorText>{errorMessage(request.error)}</ErrorText> : null}
        <Button type="submit" fullWidth loading={request.isPending}>
          {t('auth.login.sendCode')}
        </Button>
      </form>
    )
  }
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        verify.mutate()
      }}
    >
      <p className="text-body">
        {t('auth.otp.subtitle', { target: formatEthiopianPhone(sentTo) })}
      </p>
      <Input
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        label={t('auth.otp.codeLabel')}
        helper={MOCKS_ENABLED ? t('auth.otp.demoHint', { code: DEMO_OTP }) : undefined}
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
      />
      {verify.isError ? <ErrorText>{errorMessage(verify.error)}</ErrorText> : null}
      <Button type="submit" fullWidth loading={verify.isPending} disabled={code.length !== 6}>
        {t('auth.otp.verify')}
      </Button>
    </form>
  )
}

interface GateSheetProps {
  open: boolean
  onClose: () => void
}

/** Explains why an action is not available yet, and lets the person fix it: verify the phone, or wait. */
export function GateSheet({ open, onClose }: GateSheetProps) {
  const { t } = useTranslation()
  const gate = usePhoneGate()
  const title = !gate.verified
    ? t('dimtsachin.gate.verifyTitle')
    : t('dimtsachin.gate.cooldownTitle')
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {!gate.verified ? (
        <VerifyPhone onDone={onClose} />
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-body">{t('dimtsachin.gate.cooldownBody')}</p>
          {gate.cooldownSeconds > 0 ? (
            <p role="timer" className="tabular font-display text-display">
              {clock(gate.cooldownSeconds)}
            </p>
          ) : (
            <p className="text-body text-plum-muted">{t('dimtsachin.gate.cooldownOver')}</p>
          )}
          <Button variant="secondary" onClick={onClose}>
            {t('common.close')}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
