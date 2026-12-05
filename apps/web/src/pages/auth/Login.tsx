import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type { Resolver } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Chip } from '@/components/ui/Chip'
import { ErrorText } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { authApi } from '@/features/auth/api'
import { emailLoginSchema, phoneLoginSchema } from '@/features/auth/schemas'
import { errorMessage } from '@/lib/api/client'
import { useAuthFlowStore } from '@/store/authFlow'
import type { AuthChannel } from '@/store/authFlow'
import { normalizeEthiopianPhone } from '@/utils/phone'

interface LoginValues {
  identifier: string
  ageConfirmed: boolean
}

/** One field, passwordless: phone (default) or email, plus the 18+ confirmation. */
export default function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const startFlow = useAuthFlowStore((state) => state.start)
  const requested = (location.state as { channel?: AuthChannel } | null)?.channel
  const [channel, setChannel] = useState<AuthChannel>(requested ?? 'phone')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(
      channel === 'phone' ? phoneLoginSchema : emailLoginSchema,
    ) as unknown as Resolver<LoginValues>,
    defaultValues: { identifier: '', ageConfirmed: false },
  })

  const send = useMutation({
    mutationFn: async (values: LoginValues) => {
      const identifier =
        channel === 'phone'
          ? (normalizeEthiopianPhone(values.identifier) ?? values.identifier)
          : values.identifier.trim().toLowerCase()
      const { resendAfterSeconds } = await authApi.requestOtp(channel, identifier)
      startFlow(channel, identifier, values.ageConfirmed, resendAfterSeconds)
    },
    onSuccess: () => void navigate('/otp'),
  })

  const switchChannel = (next: AuthChannel) => {
    setChannel(next)
    send.reset()
    reset({ identifier: '', ageConfirmed: false })
  }
  const fieldError = (message?: string) => (message ? t(message as never) : undefined)

  return (
    <AuthPage back>
      <h1>{t('auth.login.title')}</h1>
      <p className="mt-1 text-body text-plum-muted">{t('auth.login.subtitle')}</p>

      <div role="group" aria-label={t('auth.login.title')} className="mt-6 flex gap-2">
        <Chip selected={channel === 'phone'} onClick={() => switchChannel('phone')}>
          {t('auth.login.phoneTab')}
        </Chip>
        <Chip selected={channel === 'email'} onClick={() => switchChannel('email')}>
          {t('auth.login.emailTab')}
        </Chip>
      </div>

      <form
        onSubmit={(event) => void handleSubmit((values) => send.mutate(values))(event)}
        noValidate
        className="mt-6 flex flex-col gap-5"
      >
        {channel === 'phone' ? (
          <Input
            key="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            label={t('auth.login.phoneLabel')}
            helper={t('auth.login.phoneHelper')}
            error={fieldError(errors.identifier?.message)}
            {...register('identifier')}
          />
        ) : (
          <Input
            key="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            label={t('auth.login.emailLabel')}
            error={fieldError(errors.identifier?.message)}
            {...register('identifier')}
          />
        )}
        <Checkbox error={fieldError(errors.ageConfirmed?.message)} {...register('ageConfirmed')}>
          {t('auth.login.ageConfirm')}
        </Checkbox>
        {send.isError ? <ErrorText>{errorMessage(send.error)}</ErrorText> : null}
        <Button type="submit" fullWidth loading={send.isPending}>
          {t('auth.login.sendCode')}
        </Button>
      </form>

      <p className="mt-auto pt-8 text-center text-small text-plum-muted">
        {t('auth.login.privacyNote')}
      </p>
    </AuthPage>
  )
}
