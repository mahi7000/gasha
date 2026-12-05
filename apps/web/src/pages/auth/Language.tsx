import { useState } from 'react'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { isLanguage, LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES, setLanguage } from '@/i18n'
import type { Language as Lang } from '@/i18n'
import { isStandalone } from '@/hooks/useInstallPrompt'
import { usePrefsStore } from '@/store/prefs'
import { cn } from '@/utils/cn'

/** First screen on a fresh install. Amharic is preselected; the choice is saved on Continue. */
export default function Language() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const onboardingDone = usePrefsStore((state) => state.onboardingDone)
  const installGuideDone = usePrefsStore((state) => state.installGuideDone)
  const [selected, setSelected] = useState<Lang>(isLanguage(i18n.language) ? i18n.language : 'am')

  const choose = (lang: Lang) => {
    setSelected(lang)
    void setLanguage(lang)
  }

  const next = async () => {
    await setLanguage(selected)
    if (onboardingDone) void navigate('/welcome', { replace: true })
    else if (!isStandalone() && !installGuideDone) void navigate('/install')
    else void navigate('/onboarding')
  }

  return (
    <AuthPage language={false}>
      <h1>{t('language.title')}</h1>
      <p className="mt-1 text-body text-plum-muted">{t('language.subtitle')}</p>
      <div role="radiogroup" aria-label={t('language.title')} className="mt-8 flex flex-col gap-3">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const active = selected === lang
          return (
            <button
              key={lang}
              type="button"
              role="radio"
              aria-checked={active}
              lang={lang}
              onClick={() => choose(lang)}
              className={cn(
                'flex min-h-16 items-center justify-between rounded-card border px-5 text-h2 transition-colors duration-150',
                active
                  ? 'border-magenta-strong bg-magenta-soft text-magenta-strong'
                  : 'border-line bg-surface text-plum hover:bg-peach',
              )}
            >
              {LANGUAGE_NATIVE_NAMES[lang]}
              {active ? <Icon icon={Check} size="button" /> : null}
            </button>
          )
        })}
      </div>
      <div className="mt-auto pt-8">
        <Button fullWidth onClick={() => void next()}>
          {t('common.continue')}
        </Button>
      </div>
    </AuthPage>
  )
}
