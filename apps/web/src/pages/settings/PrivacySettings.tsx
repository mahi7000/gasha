import { Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Logo } from '@/components/layout/Logo'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { BRAND_NAME } from '@/config/brand'

const STORED = ['phone', 'reports', 'device', 'none'] as const
const CHOICES = ['share', 'delete', 'export'] as const
const TERMS = ['use', 'ai', 'safety'] as const

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
    >
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

/** Privacy notice, terms and about, in plain words. It states what a PWA cannot do about screenshots (FR-SAFE-05). */
export default function PrivacySettings() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <p className="text-body text-plum-muted">{t('privacy.intro')}</p>

      <Section id="p-stored" title={t('privacy.stored.title')}>
        <ul className="flex list-disc flex-col gap-2 ps-5 text-body">
          {STORED.map((key) => (
            <li key={key}>{t(`privacy.stored.${key}`)}</li>
          ))}
        </ul>
      </Section>

      <Section id="p-choices" title={t('privacy.choices.title')}>
        <ul className="flex list-disc flex-col gap-2 ps-5 text-body">
          {CHOICES.map((key) => (
            <li key={key}>{t(`privacy.choices.${key}`)}</li>
          ))}
        </ul>
      </Section>

      <Section id="p-limits" title={t('privacy.limits.title')}>
        <Card tone="peach" className="flex items-start gap-3">
          <Icon icon={Info} size="inline" className="mt-1 shrink-0 text-info" />
          <p className="text-body">{t('privacy.limits.screenshots')}</p>
        </Card>
        <p className="text-body">{t('privacy.limits.history')}</p>
      </Section>

      <Section id="p-terms" title={t('privacy.terms.title')}>
        <ul className="flex list-disc flex-col gap-2 ps-5 text-body">
          {TERMS.map((key) => (
            <li key={key}>{t(`privacy.terms.${key}`)}</li>
          ))}
        </ul>
        <p className="text-small text-plum-muted">{t('privacy.terms.draft')}</p>
      </Section>

      <Section id="p-about" title={t('privacy.about.title')}>
        <div className="flex items-center gap-3">
          <Logo size={56} />
          <p className="font-display text-h2">{BRAND_NAME}</p>
        </div>
        <p className="text-body">{t('privacy.about.body')}</p>
      </Section>
    </div>
  )
}
