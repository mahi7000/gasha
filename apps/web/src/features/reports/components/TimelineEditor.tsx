import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { todayIso } from '../schemas'
import type { TimelineEntry } from '../schemas'

const NOTE_MAX = 300

interface TimelineEditorProps {
  entries: TimelineEntry[]
  onChange: (entries: TimelineEntry[]) => void
}

/** Chronology of what happened and when: add, edit and delete entries (FR-REP-07). */
export function TimelineEditor({ entries, onChange }: TimelineEditorProps) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))

  const validate = (): boolean => {
    if (!date) return fail('reports.timeline.errors.date')
    if (date > todayIso()) return fail('reports.errors.dateFuture')
    if (!note.trim()) return fail('reports.timeline.errors.note')
    return true
  }
  const fail = (key: string) => {
    setError(t(key as 'reports.errors.dateFuture'))
    return false
  }
  const reset = () => {
    setDate('')
    setNote('')
    setError(null)
    setEditingId(null)
  }

  const submit = () => {
    if (!validate()) return
    const cleaned = note.trim().slice(0, NOTE_MAX)
    if (editingId) {
      onChange(
        entries.map((entry) =>
          entry.id === editingId ? { ...entry, date, note: cleaned } : entry,
        ),
      )
    } else {
      onChange([...entries, { id: crypto.randomUUID().slice(0, 8), date, note: cleaned }])
    }
    reset()
  }

  const startEdit = (entry: TimelineEntry) => {
    setEditingId(entry.id)
    setDate(entry.date)
    setNote(entry.note)
    setError(null)
  }

  return (
    <section aria-labelledby="timeline-title" className="flex flex-col gap-3">
      <div>
        <h3 id="timeline-title" className="text-label text-plum">
          {t('reports.timeline.title')}{' '}
          <span className="font-normal text-plum-muted">{t('ui.input.optional')}</span>
        </h3>
        <p className="text-small text-plum-muted">{t('reports.timeline.helper')}</p>
      </div>

      {sorted.length > 0 ? (
        <ol className="flex flex-col gap-2">
          {sorted.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-2 rounded-btn border border-line bg-surface p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="tabular text-small text-plum-muted">
                  {formatDate(new Date(`${entry.date}T00:00:00`), language)}
                </p>
                <p className="break-words text-body">{entry.note}</p>
              </div>
              <button
                type="button"
                onClick={() => startEdit(entry)}
                aria-label={t('reports.timeline.edit')}
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
              >
                <Icon icon={Pencil} size="inline" />
              </button>
              <button
                type="button"
                onClick={() => onChange(entries.filter((item) => item.id !== entry.id))}
                aria-label={t('reports.timeline.delete')}
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
              >
                <Icon icon={Trash2} size="inline" />
              </button>
            </li>
          ))}
        </ol>
      ) : null}

      <div className="flex flex-col gap-3 rounded-btn border border-dashed border-line p-3">
        <Input
          type="date"
          label={t('reports.timeline.dateLabel')}
          max={todayIso()}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <Input
          label={t('reports.timeline.noteLabel')}
          maxLength={NOTE_MAX}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              submit()
            }
          }}
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
        <div className="flex gap-2">
          <Button variant="secondary" icon={editingId ? Pencil : Plus} onClick={submit}>
            {editingId ? t('common.save') : t('reports.timeline.add')}
          </Button>
          {editingId ? (
            <Button variant="ghost" onClick={reset}>
              {t('common.cancel')}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  )
}
