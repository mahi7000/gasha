import { useState } from 'react'
import { Building2, Flag, FlaskConical, Info, Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { FlagSheet } from '@/features/dimtsachin/components/FlagSheet'
import { StatusBadge } from '@/features/dimtsachin/components/StatusBadge'
import { UpdatesTimeline } from '@/features/dimtsachin/components/UpdatesTimeline'
import { VoteSection } from '@/features/dimtsachin/components/VoteSection'
import { useCampaignLive } from '@/features/dimtsachin/hooks'
import { pickText } from '@/features/dimtsachin/schemas'
import { shareCampaign } from '@/features/dimtsachin/share'
import { isLanguage } from '@/i18n'
import { ApiError } from '@/lib/api/client'
import { cn } from '@/utils/cn'

/**
 * One campaign: the redacted public text, only redacted pictures, the target, a live vote
 * total, the footnote that votes are not a verdict, updates, and share and flag. There is
 * deliberately no comment box (FR-DIM-17).
 */
export default function CampaignDetail() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const campaign = useCampaignLive(id)
  const [flagging, setFlagging] = useState(false)

  if (campaign.isPending) {
    return (
      <SkeletonGroup className="mx-auto flex max-w-2xl flex-col gap-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-48 w-full rounded-card" />
      </SkeletonGroup>
    )
  }
  if (campaign.isError) {
    const missing = campaign.error instanceof ApiError && campaign.error.status === 404
    return (
      <ErrorState
        description={missing ? t('errors.not_found') : undefined}
        onRetry={() => void campaign.refetch()}
      />
    )
  }

  const data = campaign.data
  const title = pickText(data.title, language)
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{t(`dimtsachin.categories.${data.category}`)}</Badge>
          <StatusBadge status={data.status} />
          {data.demo ? <Badge icon={FlaskConical}>{t('dimtsachin.demo')}</Badge> : null}
        </div>
        <h2 className="text-h1">{title}</h2>
        <p className="text-small text-plum-muted">
          {data.creatorLabel
            ? t('dimtsachin.sharedBy', { name: data.creatorLabel })
            : t('dimtsachin.sharedAnonymously')}
        </p>
      </div>

      {data.demo ? (
        <Card tone="peach" className="flex items-start gap-3">
          <Icon icon={Info} size="inline" className="mt-1 shrink-0" />
          <p className="text-small">{t('dimtsachin.demoNote')}</p>
        </Card>
      ) : null}

      {data.moderationReason ? (
        <Card role="note" tone="peach" className="flex flex-col gap-2">
          <p className="text-label text-plum-muted">{t('dimtsachin.moderatorSays')}</p>
          <p className="text-body">{data.moderationReason}</p>
          {data.status === 'needs_changes' ? (
            <Link
              to="/dimtsachin/mine"
              className={cn(buttonClasses({ variant: 'secondary' }), 'self-start')}
            >
              {t('dimtsachin.mine.edit')}
            </Link>
          ) : null}
        </Card>
      ) : null}

      <p className="max-w-[65ch] whitespace-pre-wrap break-words text-body">
        {pickText(data.body, language)}
      </p>

      {data.media.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2" aria-label={t('dimtsachin.images')}>
          {data.media.map((item) => (
            <li key={item.id}>
              <img
                src={item.url}
                alt={t('dimtsachin.imageAlt')}
                className="w-full rounded-btn border border-line"
              />
            </li>
          ))}
        </ul>
      ) : null}

      {data.targetInstitution ? (
        <p className="flex items-start gap-2 text-body">
          <Icon icon={Building2} size="inline" className="mt-1 shrink-0 text-plum-muted" />
          <span>
            <span className="text-small text-plum-muted">{t('dimtsachin.target')}</span>
            <span className="block">{data.targetInstitution}</span>
          </span>
        </p>
      ) : null}

      <VoteSection campaign={data} mode={campaign.mode} />

      {data.updates.length > 0 ? (
        <section aria-labelledby="updates-title" className="flex flex-col gap-3">
          <h2 id="updates-title">{t('dimtsachin.updates.title')}</h2>
          <UpdatesTimeline updates={data.updates} />
        </section>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          icon={Share2}
          onClick={() => void shareCampaign(data.id, title, data.voteCount, t)}
        >
          {t('common.share')}
        </Button>
        {data.isMine ? null : (
          <Button variant="ghost" icon={Flag} onClick={() => setFlagging(true)}>
            {t('dimtsachin.flag.action')}
          </Button>
        )}
      </div>
      <p className="text-small text-plum-muted">{t('dimtsachin.share.note')}</p>

      <FlagSheet id={data.id} open={flagging} onClose={() => setFlagging(false)} />
    </div>
  )
}
