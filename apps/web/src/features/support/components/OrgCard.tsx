import { BadgeCheck, ChevronRight, Clock, FlaskConical, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { isLanguage } from '@/i18n'
import { useOrgName } from '../useOrgName'
import { formatDate } from '@/i18n/format'
import { isStale } from '../schemas'
import type { Organisation } from '../schemas'

/** Verified date, or the stale warning after six months (FR-SUP-03). Always icon plus words. */
export function VerifiedBadge({ org }: { org: Organisation }) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  return isStale(org.lastVerified) ? (
    <Badge tone="stale" icon={Clock}>
      {t('support.stale')}
    </Badge>
  ) : (
    <Badge tone="verified" icon={BadgeCheck}>
      {t('support.verified', { date: formatDate(new Date(org.lastVerified), language) })}
    </Badge>
  )
}

export function DemoBadge() {
  const { t } = useTranslation()
  return (
    <Badge tone="neutral" icon={FlaskConical}>
      {t('support.demo')}
    </Badge>
  )
}

/** One organisation in a list: names in both languages, where, what it costs, and how fresh the entry is. */
export function OrgCard({ org }: { org: Organisation }) {
  const { t } = useTranslation()
  const name = useOrgName()
  return (
    <Link
      to={`/support/${org.id}`}
      className="flex items-start gap-3 rounded-card border border-line bg-surface p-4 transition-colors duration-150 hover:bg-peach"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold">{name.primary(org)}</span>
        <span className="block text-small text-plum-muted">{name.secondary(org)}</span>
        <span className="mt-2 flex flex-wrap gap-2">
          <Badge icon={MapPin}>{t(`support.cities.${org.city}`)}</Badge>
          <Badge>{t(`support.cost.${org.cost}`)}</Badge>
          <VerifiedBadge org={org} />
          {org.demo ? <DemoBadge /> : null}
        </span>
      </span>
      <Icon icon={ChevronRight} size="inline" className="mt-1 shrink-0 text-plum-muted" />
    </Link>
  )
}
