import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { CopyButton } from '@/components/ui/CopyButton'
import { ErrorState } from '@/components/ui/ErrorState'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { GuideImage } from '@/features/protection/components/GuideImage'
import { PlatformChips } from '@/features/protection/components/PlatformChips'
import { guideImageUrl } from '@/features/protection/catalog'
import type { PlatformId } from '@/features/protection/catalog'
import { useImpersonationContent } from '@/features/protection/hooks'
import { isLanguage, LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES } from '@/i18n'
import type { Language } from '@/i18n'
import { cn } from '@/utils/cn'

/**
 * Steps to report a fake account on each platform, plus a ready-made report text in
 * Amharic and English to copy (FR-PROT-05). What the person types stays on this screen.
 */
export default function Impersonation() {
  const { t, i18n } = useTranslation()
  const uiLanguage: Language = isLanguage(i18n.language) ? i18n.language : 'am'
  const [platform, setPlatform] = useState<PlatformId>('facebook')
  const [textLanguage, setTextLanguage] = useState<Language>(uiLanguage)
  const [account, setAccount] = useState('')

  const guide = useImpersonationContent(uiLanguage)
  const textContent = useImpersonationContent(textLanguage)

  if (guide.isError || textContent.isError) {
    return <ErrorState onRetry={() => void Promise.all([guide.refetch(), textContent.refetch()])} />
  }

  const reportText = textContent.data
    ? textContent.data.reportText.replace('{{account}}', account.trim() || textContent.data.blank)
    : ''

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <p className="text-body text-plum-muted">{t('protection.impersonation.intro')}</p>

      <PlatformChips
        label={t('protection.impersonation.platforms')}
        value={platform}
        onChange={setPlatform}
      />

      <section aria-labelledby="imp-steps">
        <h2 id="imp-steps" className="mb-3">
          {t('protection.impersonation.stepsTitle')}
        </h2>
        {guide.data ? (
          <Card>
            <ol className="flex flex-col gap-4">
              {guide.data.steps[platform].map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="tabular mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-magenta-soft text-label text-magenta-strong">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-body">{step}</p>
                    <GuideImage
                      src={guideImageUrl(platform, 'impersonation', index + 1)}
                      alt={t('protection.checkup.imageAlt', { step: index + 1 })}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-small text-plum-muted">{t('protection.checkup.menuNote')}</p>
          </Card>
        ) : (
          <Skeleton className="h-48 w-full rounded-card" />
        )}
      </section>

      <section aria-labelledby="imp-text" className="flex flex-col gap-4">
        <h2 id="imp-text">{t('protection.impersonation.textTitle')}</h2>
        <Input
          label={t('protection.impersonation.accountLabel')}
          helper={t('protection.impersonation.accountHelper')}
          optional
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={account}
          onChange={(event) => setAccount(event.target.value)}
        />
        <div
          role="group"
          aria-label={t('protection.impersonation.textLanguage')}
          className="flex gap-2"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <Chip
              key={lang}
              selected={textLanguage === lang}
              onClick={() => setTextLanguage(lang)}
              lang={lang}
            >
              {LANGUAGE_NATIVE_NAMES[lang]}
            </Chip>
          ))}
        </div>
        {/* select-all lets a person copy by hand if the browser blocks the Copy button */}
        <pre
          lang={textLanguage}
          className={cn(
            'select-all whitespace-pre-wrap break-words rounded-btn border border-line bg-surface p-4 font-sans text-body',
            !textContent.data && 'min-h-32',
          )}
        >
          {reportText}
        </pre>
        <CopyButton
          text={reportText}
          label={t('protection.impersonation.copy')}
          className="self-start"
        />
      </section>

      <Card tone="peach">
        <p className="text-body">{t('protection.impersonation.next')}</p>
        <Link to="/reports/new" className={cn(buttonClasses({ variant: 'secondary' }), 'mt-3')}>
          {t('home.quick.report')}
        </Link>
      </Card>
    </div>
  )
}
