import { useState } from 'react'
import { FileDown, Pencil, Trash2, Vault } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { CopyButton } from '@/components/ui/CopyButton'
import { ErrorState } from '@/components/ui/ErrorState'
import { Select } from '@/components/ui/Select'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/Toast'
import { Toggle } from '@/components/ui/Toggle'
import { EvidenceUploader } from '@/features/evidence/components/EvidenceUploader'
import { useReportEvidence } from '@/features/evidence/hooks'
import { ReportFacts } from '@/features/reports/components/ReportFacts'
import { RoutingGuide } from '@/features/reports/components/RoutingGuide'
import { ShareWithOrganisation } from '@/features/reports/components/ShareWithOrganisation'
import { createDraftFromReport } from '@/features/reports/fromReport'
import { useDeleteReport, useReport, useSetAnonymous, useSetStatus } from '@/features/reports/hooks'
import { REPORT_STATUSES } from '@/features/reports/options'
import type { ReportStatus } from '@/features/reports/options'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { errorMessage, ApiError } from '@/lib/api/client'
import { cn } from '@/utils/cn'

const STATUS_CHOICES = REPORT_STATUSES.filter((status) => status !== 'draft')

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

/** One report: its status, content, evidence, routing guidance, sharing, export, edit and delete (FR-REP-09 to 14). */
export default function ReportDetail() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const report = useReport(id)
  const evidence = useReportEvidence(id)
  const setStatus = useSetStatus(id)
  const setAnonymous = useSetAnonymous(id)
  const deleteReport = useDeleteReport()
  const [deleting, setDeleting] = useState(false)

  const edit = useMutation({
    mutationFn: async () =>
      report.data ? createDraftFromReport(report.data) : Promise.reject(new Error('No report')),
    onSuccess: (draftId) => void navigate(`/reports/new?draft=${draftId}`),
  })

  if (report.isPending) {
    return (
      <SkeletonGroup className="mx-auto flex max-w-2xl flex-col gap-4">
        <Skeleton className="h-32 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </SkeletonGroup>
    )
  }
  if (report.isError) {
    const missing = report.error instanceof ApiError && report.error.status === 404
    return (
      <ErrorState
        description={missing ? t('errors.not_found') : undefined}
        onRetry={() => void report.refetch()}
      />
    )
  }

  const data = report.data
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <Card className="flex flex-col gap-4">
        <div>
          <p className="text-small text-plum-muted">{t('reports.success.reference')}</p>
          <p className="tabular font-display text-h1">{data.reference}</p>
          <p className="text-small text-plum-muted">
            {t('reports.detail.created', { date: formatDate(new Date(data.createdAt), language) })}
          </p>
        </div>
        <CopyButton text={data.reference} className="self-start" />
        <Select
          label={t('reports.detail.status')}
          helper={t('reports.detail.statusHint')}
          value={data.status}
          disabled={setStatus.isPending}
          onChange={(event) => setStatus.mutate(event.target.value as ReportStatus)}
          options={STATUS_CHOICES.map((status) => ({
            value: status,
            label: t(`reports.status.${status}`),
          }))}
        />
        {setStatus.isError ? (
          <p role="alert" className="text-small text-danger-text">
            {errorMessage(setStatus.error)}
          </p>
        ) : null}
      </Card>

      <Section id="detail-what" title={t('reports.detail.content')}>
        <ReportFacts report={data} t={t} language={language} />
        <div className="flex flex-wrap gap-2 border-t border-line pt-3">
          <Button
            variant="secondary"
            icon={Pencil}
            loading={edit.isPending}
            onClick={() => edit.mutate()}
          >
            {t('reports.review.edit')}
          </Button>
        </div>
      </Section>

      <Section
        id="detail-evidence"
        title={t('reports.detail.evidence', { count: evidence.data?.length ?? 0 })}
      >
        <EvidenceUploader reportId={id} existing={evidence.data ?? []} />
        <Link
          to={`/vault?report=${id}`}
          className={cn(buttonClasses({ variant: 'ghost' }), 'self-start')}
        >
          <Vault size={20} aria-hidden="true" />
          {t('reports.detail.openVault')}
        </Link>
      </Section>

      <Section id="detail-where" title={t('reports.detail.where')}>
        <RoutingGuide incidentType={data.incidentType} />
      </Section>

      <Section id="detail-share" title={t('reports.detail.share')}>
        <ShareWithOrganisation report={data} />
      </Section>

      <Section id="detail-export" title={t('reports.detail.exportTitle')}>
        <Toggle
          checked={data.anonymous}
          onChange={(value) => setAnonymous.mutate(value)}
          disabled={setAnonymous.isPending}
          description={t('reports.detail.anonymousHint')}
        >
          {t('reports.detail.anonymous')}
        </Toggle>
        <Link
          to={`/reports/${id}/export`}
          className={cn(buttonClasses({ variant: 'secondary' }), 'self-start')}
        >
          <FileDown size={24} aria-hidden="true" />
          {t('reports.detail.export')}
        </Link>
      </Section>

      <Button
        variant="danger"
        icon={Trash2}
        onClick={() => setDeleting(true)}
        className="self-start"
      >
        {t('reports.detail.delete.action')}
      </Button>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={t('reports.detail.delete.title')}
        description={t('reports.detail.delete.body')}
        confirmLabel={t('common.delete')}
        destructive
        second={{
          description: t('reports.detail.delete.permanent'),
          confirmLabel: t('reports.detail.delete.confirm'),
        }}
        onConfirm={async () => {
          await deleteReport.mutateAsync(id)
          setDeleting(false)
          toast.info(t('reports.detail.delete.done'))
          void navigate('/reports', { replace: true })
        }}
      />
    </div>
  )
}
