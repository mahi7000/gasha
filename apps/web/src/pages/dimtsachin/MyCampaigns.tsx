import { useState } from 'react'
import { Megaphone, Pencil, Trash2 } from 'lucide-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useNavigate } from 'react-router'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { MOCKS_ENABLED } from '@/config/demo'
import { StatusBadge } from '@/features/dimtsachin/components/StatusBadge'
import { deleteCampaignDraft, listCampaignDrafts } from '@/features/dimtsachin/draft'
import { createDraftFromCampaign } from '@/features/dimtsachin/fromCampaign'
import { useDemoDecision, useMyCampaigns, useWithdraw } from '@/features/dimtsachin/hooks'
import { pickText } from '@/features/dimtsachin/schemas'
import type { Campaign } from '@/features/dimtsachin/schemas'
import { isLanguage } from '@/i18n'
import { formatDate, formatNumber } from '@/i18n/format'
import { cn } from '@/utils/cn'

const tabClass = (active: boolean) =>
  cn(
    'inline-flex min-h-11 items-center rounded-full px-4 text-label transition-colors duration-150',
    active ? 'bg-magenta-soft text-magenta-strong' : 'text-plum hover:bg-peach',
  )

function CampaignRow({ campaign, onWithdraw }: { campaign: Campaign; onWithdraw: () => void }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const decide = useDemoDecision()
  const edit = useMutation({
    mutationFn: () => createDraftFromCampaign(campaign),
    onSuccess: (draftId) => void navigate(`/dimtsachin/campaigns/new?draft=${draftId}`),
  })
  const latest = [...campaign.updates].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const live =
    campaign.status !== 'withdrawn' &&
    campaign.status !== 'closed' &&
    campaign.status !== 'rejected'

  return (
    <li className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={campaign.status} />
        {campaign.status === 'active' ? (
          <span className="tabular text-small text-plum-muted">
            {t('dimtsachin.votes', { count: formatNumber(campaign.voteCount, language) })}
          </span>
        ) : null}
      </div>
      <p className="text-h2 font-semibold">{pickText(campaign.title, language)}</p>

      {campaign.moderationReason ? (
        <p role="note" className="rounded-btn bg-peach p-3 text-body">
          <span className="block text-small text-plum-muted">{t('dimtsachin.moderatorSays')}</span>
          {campaign.moderationReason}
        </p>
      ) : null}
      {latest && campaign.status !== 'needs_changes' && campaign.status !== 'rejected' ? (
        <p className="text-small text-plum-muted">
          {t(`dimtsachin.updates.role.${latest.authorRole}`)} ·{' '}
          {formatDate(new Date(latest.createdAt), language)}: {latest.body}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {['active', 'escalated', 'responded', 'resolved'].includes(campaign.status) ? (
          <Link
            to={`/dimtsachin/${campaign.id}`}
            className={buttonClasses({ variant: 'secondary' })}
          >
            {t('dimtsachin.mine.view')}
          </Link>
        ) : null}
        {campaign.status === 'needs_changes' ? (
          <Button icon={Pencil} loading={edit.isPending} onClick={() => edit.mutate()}>
            {t('dimtsachin.mine.edit')}
          </Button>
        ) : null}
        {live ? (
          <Button variant="danger" icon={Trash2} onClick={onWithdraw}>
            {t('dimtsachin.mine.withdraw')}
          </Button>
        ) : null}
      </div>

      {/* Demo only: stands in for the moderator, so the whole flow can be tried. */}
      {MOCKS_ENABLED && campaign.status === 'pending_review' ? (
        <div className="flex flex-col gap-2 rounded-btn border border-dashed border-line p-3">
          <p className="text-small text-plum-muted">{t('dimtsachin.mine.demoModerator')}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              loading={decide.isPending}
              onClick={() => decide.mutate({ id: campaign.id, decision: 'approve' })}
            >
              {t('dimtsachin.mine.demoApprove')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => decide.mutate({ id: campaign.id, decision: 'changes' })}
            >
              {t('dimtsachin.mine.demoChanges')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => decide.mutate({ id: campaign.id, decision: 'reject' })}
            >
              {t('dimtsachin.mine.demoReject')}
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  )
}

/** The person's own campaigns and drafts, with each status and the moderator's reason (plan 3.5). */
export default function MyCampaigns() {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const mine = useMyCampaigns()
  const drafts = useQuery({
    queryKey: ['dimtsachin', 'drafts'],
    queryFn: listCampaignDrafts,
    networkMode: 'always',
    staleTime: 0,
    gcTime: 0,
  })
  const withdraw = useWithdraw()
  const [withdrawing, setWithdrawing] = useState<string | null>(null)
  const empty = mine.data?.length === 0 && drafts.data?.length === 0

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <nav aria-label={t('screens.dimtsachin')} className="flex flex-wrap gap-1">
        <NavLink to="/dimtsachin" end className={({ isActive }) => tabClass(isActive)}>
          {t('dimtsachin.tabs.campaigns')}
        </NavLink>
        <NavLink to="/dimtsachin/petitions" className={({ isActive }) => tabClass(isActive)}>
          {t('screens.petitions')}
        </NavLink>
        <NavLink to="/dimtsachin/mine" className={({ isActive }) => tabClass(isActive)}>
          {t('screens.myCampaigns')}
        </NavLink>
      </nav>

      <Link to="/dimtsachin/campaigns/new" className={buttonClasses({ fullWidth: true })}>
        {t('dimtsachin.start')}
      </Link>

      {mine.isPending ? (
        <SkeletonGroup className="flex flex-col gap-3">
          <Skeleton className="h-36 w-full rounded-card" />
        </SkeletonGroup>
      ) : null}
      {mine.isError ? <ErrorState onRetry={() => void mine.refetch()} /> : null}
      {empty ? (
        <EmptyState
          icon={Megaphone}
          title={t('dimtsachin.mine.empty.title')}
          description={t('dimtsachin.mine.empty.body')}
        />
      ) : null}

      {drafts.data && drafts.data.length > 0 ? (
        <section aria-labelledby="cd-title" className="flex flex-col gap-3">
          <h2 id="cd-title">{t('dimtsachin.mine.drafts')}</h2>
          <ul className="flex flex-col gap-2">
            {drafts.data.map((draft) => (
              <li key={draft.id} className="flex items-center gap-2">
                <Link
                  to={`/dimtsachin/campaigns/new?draft=${draft.id}`}
                  className="min-w-0 flex-1 rounded-card border border-line bg-surface p-4 hover:bg-peach"
                >
                  <span className="block truncate font-semibold">
                    {draft.title || t('reports.drafts.untitled')}
                  </span>
                  <span className="tabular text-small text-plum-muted">
                    {t('reports.drafts.step', { current: draft.step, total: 6 })} ·{' '}
                    {formatDate(new Date(draft.updatedAt), language)}
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label={t('reports.drafts.delete')}
                  onClick={() => void deleteCampaignDraft(draft.id).then(() => drafts.refetch())}
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
                >
                  <Icon icon={Trash2} size="inline" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {mine.data && mine.data.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {mine.data.map((campaign) => (
            <CampaignRow
              key={campaign.id}
              campaign={campaign}
              onWithdraw={() => setWithdrawing(campaign.id)}
            />
          ))}
        </ul>
      ) : null}

      <Card tone="peach">
        <p className="text-small">{t('dimtsachin.mine.note')}</p>
      </Card>

      <ConfirmDialog
        open={withdrawing !== null}
        onClose={() => setWithdrawing(null)}
        title={t('dimtsachin.mine.withdrawTitle')}
        description={t('dimtsachin.mine.withdrawBody')}
        confirmLabel={t('dimtsachin.mine.withdraw')}
        destructive
        onConfirm={async () => {
          if (withdrawing) await withdraw.mutateAsync(withdrawing)
          setWithdrawing(null)
        }}
      />
    </div>
  )
}
