import type { TFunction } from 'i18next'
import type { Language } from '@/i18n'
import { formatDate } from '@/i18n/format'
import type { Report } from '../schemas'

interface ReportFactsProps {
  report: Report
  /** The translator to use. The PDF export passes one fixed to the language chosen for the document. */
  t: TFunction
  language: Language
  className?: string
}

/** The content of a report as a list of labelled facts. Shared by the detail screen and the printable export. */
export function ReportFacts({ report, t, language, className }: ReportFactsProps) {
  const day = (value: string) => formatDate(new Date(`${value}T00:00:00`), language)
  const when =
    report.whenKind === 'period'
      ? `${day(report.date)} – ${report.dateTo ? day(report.dateTo) : ''}`
      : `${day(report.date)}${report.time ? `, ${report.time}` : ''}`
  const involved = [
    t(`reports.involved.${report.involvedKind}.label`),
    report.involvedKind === 'unknown' ? '' : report.involvedDetail,
  ]
    .filter(Boolean)
    .join(': ')
  const list = (items: string[], note: string) =>
    [items.join(', '), note].filter(Boolean).join('\n') || '—'
  const timeline = [...report.timeline].sort((a, b) => a.date.localeCompare(b.date))

  const rows: Array<[string, string]> = [
    [t('reports.fields.incidentType'), t(`reports.incidentTypes.${report.incidentType}`)],
    [t('reports.fields.channel'), t(`reports.channels.${report.channel}`)],
    [t('reports.fields.when'), when],
    [t('reports.fields.involved'), involved || '—'],
    [t('reports.fields.description'), report.description],
    [
      t('reports.fields.impact'),
      list(
        report.impactKinds.map((kind) => t(`reports.impact.${kind}`)),
        report.impactNote,
      ),
    ],
    [
      t('reports.fields.outcome'),
      list(
        report.outcomeKinds.map((kind) => t(`reports.outcome.${kind}`)),
        report.outcomeNote,
      ),
    ],
  ]

  return (
    <div className={className}>
      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="py-3">
            <dt className="text-small text-plum-muted">{label}</dt>
            <dd className="mt-0.5 whitespace-pre-wrap break-words text-body">{value}</dd>
          </div>
        ))}
      </dl>
      {timeline.length > 0 ? (
        <div className="border-t border-line pt-3">
          <h3 className="text-small text-plum-muted">{t('reports.timeline.title')}</h3>
          <ol className="mt-1 flex flex-col gap-1">
            {timeline.map((entry) => (
              <li key={entry.id} className="text-body">
                <span className="tabular font-semibold">{day(entry.date)}</span> — {entry.note}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  )
}
