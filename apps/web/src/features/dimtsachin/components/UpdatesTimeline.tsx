import { useTranslation } from 'react-i18next'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import type { Campaign } from '../schemas'

/** Institution responses and status changes, each labelled by who wrote it (plan 3.2.7). */
export function UpdatesTimeline({ updates }: { updates: Campaign['updates'] }) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  if (updates.length === 0) return null
  const ordered = [...updates].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <ol className="flex flex-col gap-4 border-s-2 border-line ps-4">
      {ordered.map((update) => (
        <li key={update.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -start-[1.4rem] top-1.5 size-2.5 rounded-full bg-magenta"
          />
          <p className="text-label text-plum">
            {t(`dimtsachin.updates.role.${update.authorRole}`)}
            <span className="tabular ms-2 font-normal text-plum-muted">
              {formatDate(new Date(update.createdAt), language)}
            </span>
          </p>
          <p className="mt-0.5 text-body">{update.body}</p>
        </li>
      ))}
    </ol>
  )
}
