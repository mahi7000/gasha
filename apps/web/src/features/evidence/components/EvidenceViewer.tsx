import { useEffect, useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { CopyButton } from '@/components/ui/CopyButton'
import { ErrorState } from '@/components/ui/ErrorState'
import { Sheet } from '@/components/ui/Sheet'
import { Skeleton } from '@/components/ui/Skeleton'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { formatBytes } from '@/lib/files'
import { useRemoveEvidence, useSignedUrl } from '../hooks'
import type { EvidenceItem } from '../schemas'

const TEXT_PREVIEW_LIMIT = 100_000

/** Plain text is fetched and shown as text, never inserted as HTML. */
function TextPreview({ url }: { url: string }) {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    void fetch(url, { cache: 'no-store' })
      .then((response) => response.text())
      .then((value) => !cancelled && setText(value.slice(0, TEXT_PREVIEW_LIMIT)))
      .catch(() => !cancelled && setText(''))
    return () => {
      cancelled = true
    }
  }, [url])
  return (
    <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-btn border border-line bg-surface p-3 font-sans text-small">
      {text ?? '…'}
    </pre>
  )
}

interface EvidenceViewerProps {
  item: EvidenceItem | null
  onClose: () => void
}

/** Opens one file through a fresh short-lived link, with its hash, time, type and size (FR-REP-05). */
export function EvidenceViewer({ item, onClose }: EvidenceViewerProps) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const link = useSignedUrl(item)
  const remove = useRemoveEvidence()
  const [confirming, setConfirming] = useState(false)
  const url = link.data?.url

  const download = async () => {
    if (!url || !item) return
    const blob = await (await fetch(url, { cache: 'no-store' })).blob()
    const objectUrl = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = item.name
    anchor.click()
    URL.revokeObjectURL(objectUrl)
  }

  return (
    <>
      <Sheet open={item !== null} onClose={onClose} title={item?.name ?? ''}>
        {item ? (
          <div className="flex flex-col gap-4">
            {link.isPending ? <Skeleton className="h-40 w-full rounded-card" /> : null}
            {link.isError ? <ErrorState onRetry={() => void link.refetch()} /> : null}
            {url && item.kind === 'image' ? (
              <img
                src={url}
                alt={item.name}
                className="max-h-72 w-full rounded-btn border border-line object-contain"
              />
            ) : null}
            {url && item.kind === 'video' ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption -- the person's own recording
              <video src={url} controls className="max-h-72 w-full rounded-btn" />
            ) : null}
            {url && item.kind === 'audio' ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption -- the person's own recording
              <audio src={url} controls className="w-full" />
            ) : null}
            {url && item.kind === 'text' ? <TextPreview url={url} /> : null}
            {url && item.kind === 'pdf' ? (
              <p className="text-body text-plum-muted">{t('evidence.viewer.pdf')}</p>
            ) : null}

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-small">
              <dt className="text-plum-muted">{t('evidence.viewer.type')}</dt>
              <dd>{t(`evidence.kinds.${item.kind}`)}</dd>
              <dt className="text-plum-muted">{t('evidence.viewer.size')}</dt>
              <dd className="tabular">{formatBytes(item.size)}</dd>
              <dt className="text-plum-muted">{t('evidence.viewer.uploaded')}</dt>
              <dd>
                {formatDate(new Date(item.uploadedAt), language, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </dd>
              {item.originalModified ? (
                <>
                  <dt className="text-plum-muted">{t('evidence.viewer.original')}</dt>
                  <dd>
                    {formatDate(new Date(item.originalModified), language, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </dd>
                </>
              ) : null}
              <dt className="text-plum-muted">{t('evidence.viewer.hash')}</dt>
              <dd className="tabular break-all font-mono text-small">{item.sha256}</dd>
            </dl>
            <p className="text-small text-plum-muted">{t('evidence.viewer.hashNote')}</p>

            <div className="flex flex-wrap gap-2">
              <CopyButton text={item.sha256} label={t('evidence.viewer.copyHash')} />
              <Button
                variant="secondary"
                icon={Download}
                disabled={!url}
                onClick={() => void download()}
              >
                {t('evidence.viewer.download')}
              </Button>
              <Button variant="danger" icon={Trash2} onClick={() => setConfirming(true)}>
                {t('common.delete')}
              </Button>
            </div>
          </div>
        ) : null}
      </Sheet>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t('evidence.delete.title')}
        description={t('evidence.delete.body')}
        confirmLabel={t('common.delete')}
        destructive
        second={{
          description: t('evidence.delete.permanent'),
          confirmLabel: t('evidence.delete.confirm'),
        }}
        onConfirm={async () => {
          if (item) await remove.mutateAsync({ reportId: item.reportId, evidenceId: item.id })
          setConfirming(false)
          onClose()
        }}
      />
    </>
  )
}
