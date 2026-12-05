import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { Logo } from '@/components/layout/Logo'
import { buttonClasses } from '@/components/ui/Button'
import { BRAND_NAME } from '@/config/brand'

/** The one full-gradient moment (guide 3): a calm landing for people who are signed out. */
export default function Welcome() {
  const { t } = useTranslation()
  return (
    <main
      id="main"
      tabIndex={-1}
      className="gradient-hero flex min-h-dvh flex-col px-5 pb-safe pt-safe text-ink outline-none"
    >
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
        <div className="flex min-h-14 items-center justify-end py-2">
          <LanguageSwitcher />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <Logo size={128} />
          <h1 className="font-display text-display">{BRAND_NAME}</h1>
          <p className="max-w-[28ch] text-body">{t('welcome.tagline')}</p>
        </div>
        <div className="pb-8">
          <Link to="/login" className={buttonClasses({ fullWidth: true })}>
            {t('welcome.start')}
          </Link>
        </div>
      </div>
    </main>
  )
}
