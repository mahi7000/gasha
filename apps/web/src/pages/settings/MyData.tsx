import { useState } from 'react'
import { Download, Printer, Trash2 } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorText } from '@/components/ui/Field'
import { accountApi, downloadFile } from '@/features/settings/account'
import { errorMessage } from '@/lib/api/client'
import { signOut } from '@/lib/auth'

type Count = { reports: number; evidence: number; lessons: number }

const length = (value: unknown) => (Array.isArray(value) ? value.length : 0)

/** Your own copy of your data, and the way to erase the account (FR-AUTH-08/09). */
export default function MyData() {
  const { t } = useTranslation()
  const [deleting, setDeleting] = useState(false)
  const [summary, setSummary] = useState<Count | null>(null)

  const exportJson = useMutation({
    mutationFn: accountApi.exportData,
    onSuccess: (data) =>
      downloadFile(
        `gasha-my-data-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(data, null, 2),
      ),
  })

  // The PDF is the browser's "Save as PDF" of a summary that only exists when printing.
  const exportPdf = useMutation({
    mutationFn: accountApi.exportData,
    onSuccess: (data) => {
      const lessons = data.lessons as { completed?: unknown } | undefined
      setSummary({
        reports: length(data.reports),
        evidence: length(data.evidence),
        lessons: length(lessons?.completed),
      })
      window.setTimeout(() => window.print(), 100)
    },
  })

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 print:hidden">
      <p className="text-body text-plum-muted">{t('data.intro')}</p>

      <Card className="flex flex-col gap-3">
        <h2>{t('data.export.title')}</h2>
        <p className="text-small text-plum-muted">{t('data.export.body')}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            icon={Download}
            loading={exportJson.isPending}
            onClick={() => exportJson.mutate()}
          >
            {t('data.export.json')}
          </Button>
          <Button
            variant="secondary"
            icon={Printer}
            loading={exportPdf.isPending}
            onClick={() => exportPdf.mutate()}
          >
            {t('data.export.pdf')}
          </Button>
        </div>
        {exportJson.isError ? <ErrorText>{errorMessage(exportJson.error)}</ErrorText> : null}
        {exportPdf.isError ? <ErrorText>{errorMessage(exportPdf.error)}</ErrorText> : null}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2>{t('data.delete.title')}</h2>
        <p className="text-body">{t('data.delete.body')}</p>
        <Button
          variant="danger"
          icon={Trash2}
          onClick={() => setDeleting(true)}
          className="self-start"
        >
          {t('data.delete.action')}
        </Button>
      </Card>

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={t('data.delete.confirmTitle')}
        description={t('data.delete.confirmBody')}
        confirmLabel={t('data.delete.continue')}
        destructive
        second={{ description: t('data.delete.finalBody'), confirmLabel: t('data.delete.final') }}
        onConfirm={async () => {
          await accountApi.deleteAccount()
          await signOut()
        }}
      />

      {/* Only appears on paper: what the "Save as PDF" button prints. */}
      {summary ? (
        <div className="hidden print:block">
          <h1>{t('data.print.title')}</h1>
          <p>{t('data.print.generated', { date: new Date().toLocaleString() })}</p>
          <ul>
            <li>{t('data.print.reports', { count: summary.reports })}</li>
            <li>{t('data.print.evidence', { count: summary.evidence })}</li>
            <li>{t('data.print.lessons', { count: summary.lessons })}</li>
          </ul>
          <p>{t('data.print.note')}</p>
        </div>
      ) : null}
    </div>
  )
}
