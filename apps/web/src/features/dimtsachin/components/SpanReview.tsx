import { useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Pencil, Undo2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import type { Decisions, SpanDecision } from '../redaction'
import type { PiiSpan } from '../schemas'

interface SpanReviewProps {
  label: string
  /** The text exactly as the suggestions were found in it. */
  source: string
  spans: readonly PiiSpan[]
  decisions: Decisions
  onDecide: (id: string, decision: SpanDecision | null) => void
}

/** The text with each suggestion marked. Real elements, never HTML strings, so nothing typed can run as code. */
function MarkedText({
  source,
  spans,
  decisions,
}: Pick<SpanReviewProps, 'source' | 'spans' | 'decisions'>) {
  const parts: ReactNode[] = []
  let cursor = 0
  for (const span of [...spans].sort((a, b) => a.start - b.start)) {
    if (span.start > cursor) parts.push(source.slice(cursor, span.start))
    const decided = decisions[span.id]
    parts.push(
      <mark
        key={span.id}
        className={
          decided
            ? 'rounded-sm bg-surface px-0.5 text-plum-muted line-through decoration-plum-muted'
            : 'rounded-sm bg-magenta-soft px-0.5 text-plum underline decoration-magenta decoration-2 underline-offset-4'
        }
      >
        {source.slice(span.start, span.end)}
      </mark>,
    )
    cursor = span.end
  }
  if (cursor < source.length) parts.push(source.slice(cursor))
  return <p className="whitespace-pre-wrap break-words text-body">{parts}</p>
}

function SuggestionRow({
  span,
  text,
  decision,
  onDecide,
}: {
  span: PiiSpan
  text: string
  decision: SpanDecision | undefined
  onDecide: (decision: SpanDecision | null) => void
}) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)
  const [custom, setCustom] = useState('')
  const placeholder = t(`dimtsachin.redaction.placeholder.${span.kind}`)

  return (
    <li className="flex flex-col gap-2 rounded-btn border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{t(`dimtsachin.redaction.kinds.${span.kind}`)}</Badge>
        <q className="min-w-0 break-words text-body font-semibold">{text}</q>
      </div>

      {editing ? (
        <div className="flex flex-col gap-2">
          <Input
            label={t('dimtsachin.redaction.editLabel')}
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            autoComplete="off"
          />
          <div className="flex gap-2">
            <Button
              onClick={() => {
                onDecide({ action: 'edited', replacement: custom })
                setEditing(false)
              }}
            >
              {t('common.save')}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      ) : decision ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="flex items-center gap-1.5 text-small text-plum-muted">
            <Icon icon={decision.action === 'dismissed' ? X : Check} size="badge" />
            {decision.action === 'accepted'
              ? t('dimtsachin.redaction.done.accepted', { text: placeholder })
              : decision.action === 'edited'
                ? t('dimtsachin.redaction.done.edited', { text: decision.replacement })
                : t('dimtsachin.redaction.done.dismissed')}
          </p>
          <Button variant="ghost" icon={Undo2} onClick={() => onDecide(null)}>
            {t('dimtsachin.redaction.undo')}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-small text-plum-muted">
            {t('dimtsachin.redaction.proposed', { text: placeholder })}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button icon={Check} onClick={() => onDecide({ action: 'accepted' })}>
              {t('dimtsachin.redaction.accept')}
            </Button>
            <Button
              variant="secondary"
              icon={Pencil}
              onClick={() => {
                setCustom(placeholder)
                setEditing(true)
              }}
            >
              {t('dimtsachin.redaction.edit')}
            </Button>
            <Button variant="ghost" icon={X} onClick={() => onDecide({ action: 'dismissed' })}>
              {t('dimtsachin.redaction.dismiss')}
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}

/**
 * One piece of text (the title or the message) with everything the assistant found. Nothing is
 * changed until the person decides about each suggestion: replace it, write her own words, or
 * keep it as it is (FR-DIM-02).
 */
export function SpanReview({ label, source, spans, decisions, onDecide }: SpanReviewProps) {
  const { t } = useTranslation()
  if (source.trim() === '') return null
  return (
    <section aria-label={label} className="flex flex-col gap-3">
      <h3 className="text-label text-plum-muted">{label}</h3>
      <div className="rounded-btn border border-line bg-surface p-3">
        <MarkedText source={source} spans={spans} decisions={decisions} />
      </div>
      {spans.length === 0 ? (
        <p className="text-small text-plum-muted">{t('dimtsachin.redaction.none')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {spans.map((span) => (
            <SuggestionRow
              key={span.id}
              span={span}
              text={source.slice(span.start, span.end)}
              decision={decisions[span.id]}
              onDecide={(decision) => onDecide(span.id, decision)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
