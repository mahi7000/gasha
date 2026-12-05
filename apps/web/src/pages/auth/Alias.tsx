import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Bird, Flower2, Leaf, Moon, Mountain, Shell, Star, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { authApi } from '@/features/auth/api'
import { aliasSchema, AVATAR_KEYS } from '@/features/auth/schemas'
import type { AvatarKey } from '@/features/auth/schemas'
import { errorMessage } from '@/lib/api/client'
import { useSessionStore } from '@/store/session'
import { cn } from '@/utils/cn'

const AVATAR_ICONS: Record<AvatarKey, LucideIcon> = {
  flower: Flower2,
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  star: Star,
  mountain: Mountain,
  bird: Bird,
  shell: Shell,
}

interface AliasValues {
  alias?: string
}

/** New accounts only. Both fields are optional; GASHA never asks for a real name. */
export default function Alias() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setUser = useSessionStore((state) => state.setUser)
  const [avatar, setAvatar] = useState<AvatarKey | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AliasValues>({ resolver: zodResolver(aliasSchema), defaultValues: { alias: '' } })

  const save = useMutation({
    mutationFn: (values: AliasValues) =>
      authApi.updateProfile({ alias: values.alias || null, avatarKey: avatar }),
    onSuccess: (user) => {
      setUser(user)
      void navigate('/app-lock', { replace: true })
    },
  })

  return (
    <AuthPage language={false}>
      <h1>{t('auth.alias.title')}</h1>
      <p className="mt-1 text-body text-plum-muted">{t('auth.alias.subtitle')}</p>

      <form
        onSubmit={(event) => void handleSubmit((values) => save.mutate(values))(event)}
        noValidate
        className="mt-6 flex flex-col gap-6"
      >
        <Input
          label={t('auth.alias.aliasLabel')}
          helper={t('auth.alias.aliasHelper')}
          optional
          maxLength={24}
          autoComplete="off"
          error={errors.alias?.message ? t(errors.alias.message as never) : undefined}
          {...register('alias')}
        />

        <fieldset>
          <legend className="mb-3 text-label text-plum">{t('auth.alias.avatarLegend')}</legend>
          <div className="grid grid-cols-4 gap-3">
            {AVATAR_KEYS.map((key) => (
              <label key={key} className="relative">
                <input
                  type="radio"
                  name="avatar"
                  value={key}
                  checked={avatar === key}
                  onChange={() => setAvatar(key)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'flex aspect-square flex-col items-center justify-center gap-1 rounded-card border border-line bg-surface text-plum-muted transition-colors duration-150',
                    'peer-checked:border-magenta-strong peer-checked:bg-magenta-soft peer-checked:text-magenta-strong',
                    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-magenta',
                  )}
                >
                  <Icon icon={AVATAR_ICONS[key]} size="button" />
                  <span className="text-small">{t(`auth.avatars.${key}`)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {save.isError ? <ErrorText>{errorMessage(save.error)}</ErrorText> : null}
        <Button type="submit" fullWidth loading={save.isPending}>
          {t('auth.alias.save')}
        </Button>
        <Button
          variant="ghost"
          fullWidth
          onClick={() => void navigate('/app-lock', { replace: true })}
        >
          {t('common.skip')}
        </Button>
      </form>
    </AuthPage>
  )
}
