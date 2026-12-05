import { Clock, FlaskConical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { isLanguage } from '@/i18n'
import { formatNumber } from '@/i18n/format'
import { pickText } from '../schemas'
import { daysLeft } from '../time'
import type { Petition } from '../schemas'

/** A petition in a list: goal progress and a deadline countdown (plan 3.6.1). */
export function PetitionCard({ petition }: { petition: Petition }) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const days = daysLeft(petition.deadline)
  return (
    <Link
      to={`/dimtsachin/petitions/${petition.id}`}
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 transition-colors duration-150 hover:bg-peach"
    >
      <span className="text-h2 font-semibold">{pickText(petition.title, language)}</span>
      <span className="flex flex-col gap-1">
        <ProgressBar
          value={petition.count}
          max={petition.goal}
          label={t('dimtsachin.petition.progress')}
        />
        <span className="tabular text-small text-plum-muted">
          {t('dimtsachin.petition.of', {
            count: formatNumber(petition.count, language),
            goal: formatNumber(petition.goal, language),
          })}
        </span>
      </span>
      <span className="flex flex-wrap gap-2">
        <Badge icon={Clock}>
          {days > 0
            ? t('dimtsachin.petition.daysLeft', { count: days })
            : t('dimtsachin.petition.ended')}
        </Badge>
        {petition.demo ? <Badge icon={FlaskConical}>{t('dimtsachin.demo')}</Badge> : null}
      </span>
    </Link>
  )
}
