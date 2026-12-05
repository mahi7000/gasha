import { FlaskConical, HeartHandshake, Milestone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { isLanguage } from '@/i18n'
import { formatNumber } from '@/i18n/format'
import { reachedMilestone } from '../constants'
import { pickText } from '../schemas'
import type { CampaignSummary } from '../schemas'
import { StatusBadge } from './StatusBadge'

/** One campaign in a list: title in the person's language, category, total and milestone (plan 3.1.3). */
export function CampaignCard({ campaign, to }: { campaign: CampaignSummary; to?: string }) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const milestone = reachedMilestone(campaign.voteCount)
  return (
    <Link
      to={to ?? `/dimtsachin/${campaign.id}`}
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 transition-colors duration-150 hover:bg-peach"
    >
      <span className="text-h2 font-semibold">{pickText(campaign.title, language)}</span>
      <span className="flex flex-wrap items-center gap-2">
        <Badge>{t(`dimtsachin.categories.${campaign.category}`)}</Badge>
        {campaign.status === 'active' ? null : <StatusBadge status={campaign.status} />}
        {milestone ? (
          <Badge tone="success" icon={Milestone}>
            {t('dimtsachin.milestone.reached', { count: formatNumber(milestone, language) })}
          </Badge>
        ) : null}
        {campaign.demo ? <Badge icon={FlaskConical}>{t('dimtsachin.demo')}</Badge> : null}
      </span>
      <span className="tabular flex items-center gap-2 text-body text-plum-muted">
        <Icon icon={HeartHandshake} size="inline" className="text-magenta-strong" />
        {t('dimtsachin.votes', { count: formatNumber(campaign.voteCount, language) })}
      </span>
    </Link>
  )
}
