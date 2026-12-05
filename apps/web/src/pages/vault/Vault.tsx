import { useState } from 'react'
import { FileAudio, FileImage, FileText, FileVideo, Vault as VaultIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { ReauthGate } from '@/components/safety/ReauthGate'
import { buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { EvidenceViewer } from '@/features/evidence/components/EvidenceViewer'
import { useVaultEvidence } from '@/features/evidence/hooks'
import type { EvidenceItem } from '@/features/evidence/schemas'
import { useReports } from '@/features/reports/hooks'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { formatBytes } from '@/lib/files'

const KIND_ICONS: Record<EvidenceItem['kind'], LucideIcon> = {
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  pdf: FileText,
  text: FileText,
}

function VaultContents() {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const [params, setParams] = useSearchParams()
  const onlyReport = params.get('report')
  const evidence = useVaultEvidence()
  const reports = useReports()
  const [open, setOpen] = useState<EvidenceItem | null>(null)

  if (evidence.isPending || reports.isPending) {
    return (
      <SkeletonGroup className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
      </SkeletonGroup>
    )
  }
  if (evidence.isError || reports.isError) {
    return <ErrorState onRetry={() => void Promise.all([evidence.refetch(), reports.refetch()])} />
  }

  const visible = evidence.data.filter((item) => !onlyReport || item.reportId === onlyReport)
  if (visible.length === 0) {
    return (
      <EmptyState
        icon={VaultIcon}
        title={t('evidence.vault.empty.title')}
        description={t('evidence.vault.empty.body')}
        action={
          <Link to="/reports" className={buttonClasses({ variant: 'secondary' })}>
            {t('evidence.vault.empty.action')}
          </Link>
        }
      />
    )
  }

  const byReport = new Map<string, EvidenceItem[]>()
  for (const item of visible)
    byReport.set(item.reportId, [...(byReport.get(item.reportId) ?? []), item])
  return (
    <div className="flex flex-col gap-5">
      {onlyReport ? (
        <button
          type="button"
          onClick={() => setParams({}, { replace: true })}
          className="self-start text-label text-magenta-strong underline underline-offset-4"
        >
          {t('evidence.vault.showAll')}
        </button>
      ) : null}
      {[...byReport.entries()].map(([reportId, items]) => {
        const report = reports.data.find((entry) => entry.id === reportId)
        return (
          <Card key={reportId} className="flex flex-col gap-3">
            <div>
              <h2 className="tabular">{report?.reference ?? reportId}</h2>
              {report ? (
                <p className="text-small text-plum-muted">
                  {t(`reports.incidentTypes.${report.incidentType}`)}
                </p>
              ) : null}
            </div>
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(item)}
                    className="flex min-h-14 w-full items-center gap-3 py-2 text-start hover:bg-peach"
                  >
                    <Icon
                      icon={KIND_ICONS[item.kind]}
                      size="button"
                      className="shrink-0 text-plum-muted"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body">{item.name}</span>
                      <span className="tabular block text-small text-plum-muted">
                        {formatBytes(item.size)} · {formatDate(new Date(item.uploadedAt), language)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )
      })}
      <EvidenceViewer item={open} onClose={() => setOpen(null)} />
    </div>
  )
}

/** Evidence Vault (FR-REP-08): every file, grouped by report, behind the PIN. */
export default function Vault() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-2xl">
      <ReauthGate
        area="vault"
        title={t('evidence.gate.title')}
        description={t('evidence.gate.body')}
      >
        <VaultContents />
      </ReauthGate>
    </div>
  )
}
