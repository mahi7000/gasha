import { useState } from 'react'
import { Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Toggle } from '@/components/ui/Toggle'
import { useReportEvidence } from '@/features/evidence/hooks'
import { ReportFacts } from '@/features/reports/components/ReportFacts'
import { useReport, useRouting, useSetAnonymous } from '@/features/reports/hooks'
import { isLanguage, LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES } from '@/i18n'
import type { Language } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { formatBytes } from '@/lib/files'
import { useSessionStore } from '@/store/session'

const isChannelCode = (
  code: string,
): code is 'platform' | 'police_cyber' | 'legal_aid' | 'psychosocial' | 'regulator' =>
  ['platform', 'police_cyber', 'legal_aid', 'psychosocial', 'regulator'].includes(code)

/**
 * The incident summary (FR-REP-09): a clean, print-ready page in Amharic or English. The
 * browser's "Save as PDF" turns it into a file with the right Amharic fonts, which is
 * more reliable than building a PDF by hand. Menus and buttons are hidden when printing.
 */
export default function ReportExport() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const alias = useSessionStore((state) => state.user?.alias)
  const uiLanguage: Language = isLanguage(i18n.language) ? i18n.language : 'am'
  const [language, setLanguage] = useState<Language>(uiLanguage)
  const report = useReport(id)
  const evidence = useReportEvidence(id)
  const routing = useRouting(report.data?.incidentType ?? 'other')
  const setAnonymous = useSetAnonymous(id)

  if (report.isPending) return <Skeleton className="mx-auto h-96 max-w-3xl rounded-card" />
  if (report.isError) return <ErrorState onRetry={() => void report.refetch()} />

  const data = report.data
  // A translator fixed to the document's language, whatever language the app is in.
  const tx = i18n.getFixedT(language)
  const dateTime = (iso: string) =>
    formatDate(new Date(iso), language, { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 print:hidden">
        <p className="text-body text-plum-muted">{t('reports.export.intro')}</p>
        <div role="group" aria-label={t('reports.export.language')} className="flex gap-2">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <Chip
              key={lang}
              selected={language === lang}
              onClick={() => setLanguage(lang)}
              lang={lang}
            >
              {LANGUAGE_NATIVE_NAMES[lang]}
            </Chip>
          ))}
        </div>
        <Toggle
          checked={data.anonymous}
          onChange={(value) => setAnonymous.mutate(value)}
          disabled={setAnonymous.isPending}
          description={t('reports.detail.anonymousHint')}
        >
          {t('reports.detail.anonymous')}
        </Toggle>
        <Button icon={Printer} onClick={() => window.print()} className="self-start">
          {t('reports.export.print')}
        </Button>
      </div>

      <article
        lang={language}
        className="rounded-card border border-line bg-white p-6 text-black print:rounded-none print:border-0 print:p-0"
      >
        <header className="border-b border-black/20 pb-4">
          <p className="text-small uppercase tracking-[0.04em]">{tx('reports.export.brand')}</p>
          <h1 className="mt-1 text-h1">{tx('reports.export.title')}</h1>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
            <dt>{tx('reports.success.reference')}</dt>
            <dd className="tabular font-semibold">{data.reference}</dd>
            <dt>{tx('reports.detail.status')}</dt>
            <dd>{tx(`reports.status.${data.status}`)}</dd>
            <dt>{tx('reports.export.reportedBy')}</dt>
            <dd>
              {data.anonymous
                ? tx('reports.export.anonymous')
                : (alias ?? tx('reports.export.noAlias'))}
            </dd>
            <dt>{tx('reports.export.generated')}</dt>
            <dd>{dateTime(new Date().toISOString())}</dd>
          </dl>
        </header>

        <section className="mt-4">
          <h2 className="text-h2">{tx('reports.detail.content')}</h2>
          <ReportFacts report={data} t={tx} language={language} />
        </section>

        <section className="mt-4">
          <h2 className="text-h2">{tx('reports.export.evidence')}</h2>
          {evidence.data && evidence.data.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-3">
              {evidence.data.map((item) => (
                <li key={item.id} className="break-words text-body">
                  <span className="font-semibold">{item.name}</span>
                  <span className="block text-small">
                    {tx(`evidence.kinds.${item.kind}`)} · {formatBytes(item.size)} ·{' '}
                    {dateTime(item.uploadedAt)}
                  </span>
                  <span className="tabular block break-all font-mono text-small">
                    {'SHA-256: '}
                    {item.sha256}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-body">{tx('reports.export.noEvidence')}</p>
          )}
        </section>

        <section className="mt-4">
          <h2 className="text-h2">{tx('reports.export.next')}</h2>
          <ul className="mt-2 flex flex-col gap-3">
            {routing.data?.channels.filter(isChannelCode).map((channel) => (
              <li key={channel} className="text-body">
                <span className="font-semibold">{tx(`routing.channels.${channel}.title`)}</span>
                <ol className="list-decimal ps-5">
                  {(['one', 'two', 'three'] as const).map((step) => (
                    <li key={step}>{tx(`routing.channels.${channel}.steps.${step}`)}</li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-6 border-t border-black/20 pt-3 text-small">
          {tx('reports.export.footer')}
        </footer>
      </article>
    </div>
  )
}
