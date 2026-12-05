import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { assessPassword } from '@/features/protection/password'
import { cn } from '@/utils/cn'

const TIPS = ['phrase', 'unique', 'personal', 'twoFactor'] as const

/** Strength check that runs only on this device (FR-PROT-06). Nothing typed here leaves the screen. */
export default function PasswordHelper() {
  const { t } = useTranslation()
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const result = assessPassword(password)

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <p className="flex items-start gap-2 text-body text-plum-muted">
        <Icon icon={Lock} size="inline" className="mt-1 shrink-0" />
        {t('protection.password.intro')}
      </p>

      <div className="flex flex-col gap-2">
        <Input
          type={visible ? 'text' : 'password'}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          label={t('protection.password.label')}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button
          variant="ghost"
          icon={visible ? EyeOff : Eye}
          onClick={() => setVisible(!visible)}
          className="self-start"
        >
          {visible ? t('protection.password.hide') : t('protection.password.show')}
        </Button>
      </div>

      {/* The bar, the word and the advice together; colour is never the only signal. */}
      <div role="status" aria-live="polite" className="min-h-24">
        {result ? (
          <>
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={cn(
                    'h-1.5 flex-1 rounded-full',
                    segment <= result.segments ? 'bg-magenta' : 'bg-line',
                  )}
                />
              ))}
            </div>
            <p className="mt-2 text-body font-semibold">
              {t('protection.password.strength', {
                level: t(`protection.password.levels.${result.level}`),
              })}
            </p>
            <p className="text-small text-plum-muted">
              {result.common
                ? t('protection.password.common')
                : t(`protection.password.advice.${result.level}`)}
            </p>
          </>
        ) : null}
      </div>

      <Card>
        <h2>{t('protection.password.tipsTitle')}</h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-body">
          {TIPS.map((tip) => (
            <li key={tip}>{t(`protection.password.tips.${tip}`)}</li>
          ))}
        </ul>
        <h3 className="mt-5 text-label text-plum-muted">
          {t('protection.password.examplesTitle')}
        </h3>
        <ul className="mt-2 flex flex-col gap-1 text-body">
          <li>{t('protection.password.examples.one')}</li>
          <li>{t('protection.password.examples.two')}</li>
        </ul>
      </Card>
    </div>
  )
}
