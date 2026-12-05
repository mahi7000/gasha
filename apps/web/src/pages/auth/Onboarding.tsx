import { useState } from 'react'
import { HeartHandshake, Lock, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { usePrefsStore } from '@/store/prefs'
import { cn } from '@/utils/cn'

const SLIDES = [
  { id: 'what', icon: HeartHandshake },
  { id: 'data', icon: ShieldCheck },
  { id: 'private', icon: Lock },
] as const

/** Three short slides on what GASHA does, what it stores, and that everything is private. */
export default function Onboarding() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setOnboardingDone = usePrefsStore((state) => state.setOnboardingDone)
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index] ?? SLIDES[0]
  const last = index === SLIDES.length - 1

  const finish = () => {
    setOnboardingDone()
    void navigate('/login', { replace: true })
  }

  return (
    <AuthPage>
      <div className="flex min-h-12 justify-end">
        {last ? null : (
          <Button variant="ghost" onClick={finish}>
            {t('common.skip')}
          </Button>
        )}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <span className="inline-flex size-28 items-center justify-center rounded-full bg-peach text-magenta-strong">
          <Icon icon={slide.icon} size="feature" />
        </span>
        <h1>{t(`onboarding.${slide.id}.title`)}</h1>
        <p className="max-w-[34ch] text-body text-plum-muted">{t(`onboarding.${slide.id}.body`)}</p>
      </div>
      <div
        role="img"
        aria-label={t('onboarding.progress', { current: index + 1, total: SLIDES.length })}
        className="mb-6 flex justify-center gap-2"
      >
        {SLIDES.map((item, position) => (
          <span
            key={item.id}
            aria-hidden="true"
            className={cn(
              'h-2 rounded-full transition-all duration-150',
              position === index ? 'w-6 bg-magenta' : 'w-2 bg-line',
            )}
          />
        ))}
      </div>
      <Button fullWidth onClick={last ? finish : () => setIndex(index + 1)}>
        {last ? t('onboarding.start') : t('common.next')}
      </Button>
    </AuthPage>
  )
}
