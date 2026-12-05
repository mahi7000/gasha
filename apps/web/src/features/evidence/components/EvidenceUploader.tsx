import { useRef } from 'react'
import { CircleCheck, Paperclip, RotateCw, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { EVIDENCE_ACCEPT, EVIDENCE_LIMITS } from '@/config/limits'
import { formatBytes } from '@/lib/files'
import { useEvidenceUploader } from '../hooks'
import type { EvidenceItem } from '../schemas'

interface EvidenceUploaderProps {
  reportId: string
  existing: readonly EvidenceItem[]
}

/** Add files to a report: limits shown first, images shrunk, a hash computed, progress and retry (FR-REP-03/05). */
export function EvidenceUploader({ reportId, existing }: EvidenceUploaderProps) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const { items, rejections, addFiles, retry, dismiss } = useEvidenceUploader(reportId, existing)

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small text-plum-muted">
        {t('evidence.uploader.hint', {
          file: formatBytes(EVIDENCE_LIMITS.perFileBytes),
          report: formatBytes(EVIDENCE_LIMITS.perReportBytes),
        })}
      </p>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={EVIDENCE_ACCEPT}
        onChange={(event) => {
          addFiles(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}
      />
      <Button
        variant="secondary"
        icon={Paperclip}
        onClick={() => input.current?.click()}
        className="self-start"
      >
        {t('evidence.uploader.add')}
      </Button>

      {rejections.map((message) => (
        <ErrorText key={message}>{message}</ErrorText>
      ))}

      {items.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.key} className="rounded-btn border border-line bg-surface p-3">
              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate text-body">{item.name}</p>
                <span className="tabular shrink-0 text-small text-plum-muted">
                  {formatBytes(item.size)}
                </span>
                {item.status === 'done' ? (
                  <Icon
                    icon={CircleCheck}
                    size="inline"
                    className="text-success"
                    label={t('evidence.status.done')}
                  />
                ) : null}
                {item.status === 'error' ? (
                  <button
                    type="button"
                    onClick={() => retry(item.key)}
                    aria-label={t('evidence.status.retry')}
                    className="inline-flex size-10 items-center justify-center rounded-btn text-magenta-strong hover:bg-peach"
                  >
                    <Icon icon={RotateCw} size="inline" />
                  </button>
                ) : null}
                {item.status !== 'working' ? (
                  <button
                    type="button"
                    onClick={() => dismiss(item.key)}
                    aria-label={t('common.close')}
                    className="inline-flex size-10 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
                  >
                    <Icon icon={X} size="inline" />
                  </button>
                ) : null}
              </div>
              {item.status === 'working' ? (
                <ProgressBar
                  value={Math.round(item.progress * 100)}
                  label={t('evidence.status.uploading')}
                  className="mt-2"
                />
              ) : null}
              {item.error ? <ErrorText>{item.error}</ErrorText> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
