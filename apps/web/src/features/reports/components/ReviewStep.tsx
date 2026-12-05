import { CircleCheck, Lock, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CopyButton } from '@/components/ui/CopyButton'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { buttonClasses } from '@/components/ui/Button'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { errorMessage } from '@/lib/api/client'
import { firstMissingStep } from '../schemas'
import type { ReportDraft, ReportSummary } from '../schemas'

function Row({
  label,
  onEdit,
  children,
}: {
  label: string
  onEdit: () => void
  children: React.ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="min-w-0 flex-1">
        <dt className="text-small text-plum-muted">{label}</dt>
        <dd className="mt-0.5 whitespace-pre-wrap break-words text-body">{children}</dd>
      </div>
      <Button variant="ghost" onClick={onEdit} aria-label={`${t('reports.review.edit')}: ${label}`}>
        {t('reports.review.edit')}
      </Button>
    </div>
  )
}

interface ReviewStepProps {
  draft: ReportDraft
  onEdit: (step: number) => void
  onBack: () => void
  onSubmit: () => void
  pending: boolean
  error: unknown
}

/** Step 6: read it through, change anything, then send. */
export function ReviewStep({ draft, onEdit, onBack, onSubmit, pending, error }: ReviewStepProps) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const missing = firstMissingStep(draft)
  const day = (value: string) => formatDate(new Date(`${value}T00:00:00`), language)

  const when =
    draft.whenKind === 'period'
      ? `${day(draft.date)} – ${draft.dateTo ? day(draft.dateTo) : ''}`
      : `${day(draft.date)}${draft.time ? `, ${draft.time}` : ''}`
  const involved = draft.involvedKind
    ? [
        t(`reports.involved.${draft.involvedKind}.label`),
        draft.involvedKind === 'unknown' ? '' : draft.involvedDetail,
      ]
        .filter(Boolean)
        .join(': ')
    : ''
  const list = (items: string[], note: string) =>
    [items.join(', '), note].filter(Boolean).join('\n') || t('reports.review.none')

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-start gap-2 text-body text-plum-muted">
        <Icon icon={Lock} size="inline" className="mt-1 shrink-0" />
        {t('reports.review.private')}
      </p>

      {missing ? (
        <Card role="alert" tone="peach" className="flex flex-col gap-3">
          <p className="flex items-start gap-2 text-body">
            <Icon icon={TriangleAlert} size="inline" className="mt-1 shrink-0 text-amber" />
            {t('reports.review.missing')}
          </p>
          <Button variant="secondary" onClick={() => onEdit(missing)} className="self-start">
            {t('reports.review.fix')}
          </Button>
        </Card>
      ) : null}

      <dl className="divide-y divide-line rounded-card border border-line bg-surface px-5">
        <Row label={t('reports.fields.incidentType')} onEdit={() => onEdit(1)}>
          {draft.incidentType
            ? t(`reports.incidentTypes.${draft.incidentType}`)
            : t('reports.review.none')}
        </Row>
        <Row label={t('reports.fields.channel')} onEdit={() => onEdit(1)}>
          {draft.channel ? t(`reports.channels.${draft.channel}`) : t('reports.review.none')}
        </Row>
        <Row label={t('reports.fields.when')} onEdit={() => onEdit(1)}>
          {when}
        </Row>
        <Row label={t('reports.fields.involved')} onEdit={() => onEdit(2)}>
          {involved || t('reports.review.none')}
        </Row>
        <Row label={t('reports.fields.description')} onEdit={() => onEdit(3)}>
          {draft.description || t('reports.review.none')}
        </Row>
        <Row label={t('reports.review.extras')} onEdit={() => onEdit(3)}>
          {[
            t('reports.review.timelineCount', { count: draft.timeline.length }),
            draft.voiceNote ? t('reports.review.voice') : '',
          ]
            .filter(Boolean)
            .join('\n')}
        </Row>
        <Row label={t('reports.fields.impact')} onEdit={() => onEdit(4)}>
          {list(
            draft.impactKinds.map((kind) => t(`reports.impact.${kind}`)),
            draft.impactNote,
          )}
        </Row>
        <Row label={t('reports.fields.outcome')} onEdit={() => onEdit(5)}>
          {list(
            draft.outcomeKinds.map((kind) => t(`reports.outcome.${kind}`)),
            draft.outcomeNote,
          )}
        </Row>
      </dl>

      {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="secondary" onClick={onBack}>
          {t('common.back')}
        </Button>
        <Button loading={pending} disabled={missing !== null} onClick={onSubmit}>
          {draft.reportId ? t('reports.review.saveChanges') : t('reports.review.submit')}
        </Button>
      </div>
    </div>
  )
}

/** Shown once the server has accepted the report: the reference code is the person's receipt. */
export function SuccessView({ report, updated }: { report: ReportSummary; updated?: boolean }) {
  const { t } = useTranslation()
  return (
    <Card role="status" className="flex flex-col items-center gap-4 text-center">
      <Icon icon={CircleCheck} size="feature" className="text-success" />
      <h2>{updated ? t('reports.success.updatedTitle') : t('reports.success.title')}</h2>
      <p className="text-body text-plum-muted">{t('reports.success.body')}</p>
      <div className="rounded-btn bg-peach px-5 py-3">
        <p className="text-small text-plum-muted">{t('reports.success.reference')}</p>
        <p className="tabular font-display text-h1">{report.reference}</p>
      </div>
      <CopyButton text={report.reference} />
      <p className="text-small text-plum-muted">{t('reports.success.keep')}</p>
      <Link
        to={`/reports/${report.id}`}
        className={buttonClasses({ variant: 'secondary', fullWidth: true })}
      >
        {t('reports.success.addEvidence')}
      </Link>
      <Link to="/reports" className={buttonClasses({ fullWidth: true })}>
        {t('reports.success.done')}
      </Link>
    </Card>
  )
}
