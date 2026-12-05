import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/Toast'
import { DEMO_OTP, MOCKS_ENABLED } from '@/config/demo'
import { authApi } from '@/features/auth/api'
import { otpSchema } from '@/features/auth/schemas'
import { useCountdown } from '@/hooks/useCountdown'
import { errorMessage } from '@/lib/api/client'
import { queryClient } from '@/lib/queryClient'
import { useAppLockStore } from '@/store/appLock'
import { useAuthFlowStore } from '@/store/authFlow'
import { useSessionStore } from '@/store/session'
import { formatEthiopianPhone } from '@/utils/phone'

interface OtpValues {
  code: string
}

/** Six-digit code. Phones can fill it from the SMS suggestion (autocomplete one-time-code). */
export default function Otp() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const flow = useAuthFlowStore()
  const setSession = useSessionStore((state) => state.setSession)
  const secondsLeft = useCountdown(flow.resendAvailableAt)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpValues>({ resolver: zodResolver(otpSchema), defaultValues: { code: '' } })

  const verify = useMutation({
    mutationFn: (values: OtpValues) =>
      authApi.verifyOtp(flow.channel, flow.identifier, values.code, flow.ageConfirmed),
    onSuccess: ({ accessToken, user, isNewUser }) => {
      queryClient.clear()
      // A fresh sign-in already proved who is holding the phone, so skip the lock screen this once.
      useAppLockStore.setState({ locked: false })
      setSession(accessToken, user)
      void navigate(isNewUser ? '/alias' : '/', { replace: true })
    },
  })

  const resend = useMutation({
    mutationFn: () => authApi.requestOtp(flow.channel, flow.identifier),
    onSuccess: ({ resendAfterSeconds }) => {
      flow.setResendAfter(resendAfterSeconds)
      toast.info(t('auth.otp.resent'))
    },
  })

  // Clear the in-memory identifier only after the user has left this screen signed in.
  // Clearing it earlier would trip the guard below and redirect to /login before /alias.
  useEffect(
    () => () => {
      if (useSessionStore.getState().status === 'authenticated') useAuthFlowStore.getState().reset()
    },
    [],
  )

  if (!flow.identifier) return <Navigate to="/login" replace />

  const target = flow.channel === 'phone' ? formatEthiopianPhone(flow.identifier) : flow.identifier
  const submit = handleSubmit((values) => verify.mutate(values))
  const error = verify.isError
    ? errorMessage(verify.error)
    : resend.isError
      ? errorMessage(resend.error)
      : null

  return (
    <AuthPage back>
      <h1>{t('auth.otp.title')}</h1>
      <p className="mt-1 text-body text-plum-muted">{t('auth.otp.subtitle', { target })}</p>

      <form
        onSubmit={(event) => void submit(event)}
        noValidate
        className="mt-6 flex flex-col gap-5"
      >
        <Input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          label={t('auth.otp.codeLabel')}
          helper={MOCKS_ENABLED ? t('auth.otp.demoHint', { code: DEMO_OTP }) : undefined}
          error={errors.code?.message ? t(errors.code.message as never) : undefined}
          inputClassName="tabular text-center font-display text-display tracking-[0.4em]"
          {...register('code', {
            onChange: (event: { target: HTMLInputElement }) => {
              const digits = event.target.value.replace(/\D/g, '').slice(0, 6)
              event.target.value = digits
              if (digits.length === 6) void submit()
            },
          })}
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button type="submit" fullWidth loading={verify.isPending}>
          {t('auth.otp.verify')}
        </Button>
      </form>

      <div className="mt-6 flex flex-col items-center gap-1">
        {secondsLeft > 0 ? (
          <p className="text-small text-plum-muted">
            {t('auth.otp.resendIn', { seconds: secondsLeft })}
          </p>
        ) : (
          <Button variant="ghost" loading={resend.isPending} onClick={() => resend.mutate()}>
            {t('auth.otp.resend')}
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => {
            const next = flow.channel === 'phone' ? 'email' : 'phone'
            void navigate('/login', { state: { channel: next }, replace: true })
          }}
        >
          {flow.channel === 'phone' ? t('auth.otp.useEmail') : t('auth.otp.usePhone')}
        </Button>
      </div>
    </AuthPage>
  )
}
