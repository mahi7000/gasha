import { useState } from 'react'
import { ChevronRight, Clock, FilePlus2, FileText, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { buttonClasses } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { useDeleteDraft, useReportDrafts, useReports } from '@/features/reports/hooks'
import { WIZARD_STEPS } from '@/features/reports/options'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { cn } from '@/utils/cn'

const rowClass =
  'flex items-center gap-3 rounded-card border border-line bg-surface p-4 transition-colors duration-150 hover:bg-peach'

/** My reports: unfinished drafts on this device, then reports that have been sent. */
export default function Reports() {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const drafts = useReportDrafts()
  const reports = useReports()
  const deleteDraft = useDeleteDraft()
  const [deleting, setDeleting] = useState<string | null>(null)

  const date = (iso: string) => formatDate(new Date(iso), language)
  const loading = drafts.isPending || reports.isPending
  const empty = !loading && (drafts.data?.length ?? 0) === 0 && (reports.data?.length ?? 0) === 0

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link to="/reports/new" className={cn(buttonClasses({ fullWidth: true }))}>
        <Icon icon={FilePlus2} size="button" />
        {t('reports.new')}
      </Link>

      {loading ? (
        <SkeletonGroup className="flex flex-col gap-3">
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </SkeletonGroup>
      ) : null}
      {reports.isError ? <ErrorState onRetry={() => void reports.refetch()} /> : null}

      {empty ? (
        <EmptyState
          icon={FileText}
          title={t('reports.empty.title')}
          description={t('reports.empty.body')}
        />
      ) : null}

      {drafts.data && drafts.data.length > 0 ? (
        <section aria-labelledby="drafts-title" className="flex flex-col gap-3">
          <h2 id="drafts-title">{t('reports.drafts.title')}</h2>
          <ul className="flex flex-col gap-3">
            {drafts.data.map((draft) => (
              <li key={draft.id} className="flex items-center gap-2">
                <Link
                  to={`/reports/new?draft=${draft.id}`}
                  className={cn(rowClass, 'min-w-0 flex-1')}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {draft.incidentType
                        ? t(`reports.incidentTypes.${draft.incidentType}`)
                        : t('reports.drafts.untitled')}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-plum-muted">
                      <span>
                        {t('reports.drafts.step', { current: draft.step, total: WIZARD_STEPS })}
                      </span>
                      <span>{date(draft.updatedAt)}</span>
                    </span>
                    {draft.queued ? (
                      <Badge tone="stale" icon={Clock} className="mt-2">
                        {t('reports.drafts.queued')}
                      </Badge>
                    ) : null}
                  </span>
                  <Icon icon={ChevronRight} size="inline" className="shrink-0 text-plum-muted" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleting(draft.id)}
                  aria-label={t('reports.drafts.delete')}
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
                >
                  <Icon icon={Trash2} size="inline" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {reports.data && reports.data.length > 0 ? (
        <section aria-labelledby="sent-title" className="flex flex-col gap-3">
          <h2 id="sent-title">{t('reports.sent.title')}</h2>
          <ul className="flex flex-col gap-3">
            {reports.data.map((report) => (
              <li key={report.id}>
                <Link to={`/reports/${report.id}`} className={rowClass}>
                  <span className="min-w-0 flex-1">
                    <span className="tabular block font-semibold">{report.reference}</span>
                    <span className="mt-0.5 block text-small text-plum-muted">
                      {t(`reports.incidentTypes.${report.incidentType}`)} · {date(report.createdAt)}
                    </span>
                    <Badge className="mt-2">{t(`reports.status.${report.status}`)}</Badge>
                  </span>
                  <Icon icon={ChevronRight} size="inline" className="shrink-0 text-plum-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) await deleteDraft.mutateAsync(deleting)
          setDeleting(null)
        }}
        title={t('reports.drafts.deleteTitle')}
        description={t('reports.drafts.deleteBody')}
        confirmLabel={t('common.delete')}
        destructive
      />
    </div>
  )
}
