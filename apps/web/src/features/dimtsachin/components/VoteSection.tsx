import { Radio, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SolidarityNotice } from '@/components/safety/SolidarityNotice'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Milestones, ProgressBar } from '@/components/ui/ProgressBar'
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber'
import { isLanguage } from '@/i18n'
import { formatNumber } from '@/i18n/format'
import { errorMessage } from '@/lib/api/client'
import { MILESTONES, PUBLIC_STATUSES, nextMilestone, reachedMilestone } from '../constants'
import type { LiveMode } from '../hooks'
import { useVote } from '../hooks'
import type { Campaign } from '../schemas'
import { isGateError, useGatedAction } from '../useGate'
import { GateSheet } from './GateSheet'

/**
 * The total, the Stand with her button, the next milestone and the footnote that votes are
 * not a verdict. The footnote is always here, whatever the state (FR-DIM-12).
 */
export function VoteSection({ campaign, mode }: { campaign: Campaign; mode: LiveMode }) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const vote = useVote(campaign.id)
  const shown = useAnimatedNumber(campaign.voteCount)
  const open = PUBLIC_STATUSES.includes(campaign.status)

  // If the server says "verify" or "wait" even though the screen thought it was fine, show that too.
  const [serverBlocked, setServerBlocked] = useState(false)
  const toggle = () =>
    vote.mutate(
      { voted: !campaign.myVote, key: crypto.randomUUID() },
      { onError: (error) => isGateError(error) && setServerBlocked(true) },
    )
  const gate = useGatedAction(toggle)

  const next = nextMilestone(campaign.voteCount)
  const reached = reachedMilestone(campaign.voteCount)
  const reachedCount = MILESTONES.filter((milestone) => campaign.voteCount >= milestone).length

  return (
    <section
      aria-labelledby="vote-title"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5"
    >
      <h2 id="vote-title" className="sr-only">
        {t('dimtsachin.voteTitle')}
      </h2>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p
            className="tabular font-display text-display"
            aria-label={t('dimtsachin.votes', {
              count: formatNumber(campaign.voteCount, language),
            })}
          >
            {formatNumber(shown, language)}
          </p>
          <p className="text-small text-plum-muted">{t('dimtsachin.standWithHer')}</p>
        </div>
        <span className="text-small text-plum-muted" role="status">
          {mode === 'live' ? (
            <span className="inline-flex items-center gap-1.5">
              <Icon icon={Radio} size="badge" className="text-success" />
              {t('dimtsachin.live.live')}
            </span>
          ) : mode === 'polling' ? (
            <span className="inline-flex items-center gap-1.5">
              <Icon icon={WifiOff} size="badge" />
              {t('dimtsachin.live.polling')}
            </span>
          ) : (
            t('dimtsachin.live.connecting')
          )}
        </span>
      </div>

      {open ? (
        <Button
          variant="vote"
          pressed={campaign.myVote}
          loading={vote.isPending}
          onClick={gate.run}
          fullWidth
        >
          {campaign.myVote ? t('dimtsachin.youStand') : t('ui.vote.label')}
        </Button>
      ) : (
        <p className="text-body text-plum-muted">{t('dimtsachin.votingClosed')}</p>
      )}
      {vote.isError && !isGateError(vote.error) ? (
        <ErrorText>{errorMessage(vote.error)}</ErrorText>
      ) : null}

      {next ? (
        <div className="flex flex-col gap-2">
          <ProgressBar
            value={campaign.voteCount}
            max={next}
            label={t('dimtsachin.milestone.progress', { next: formatNumber(next, language) })}
          />
          <div className="flex items-center justify-between gap-3">
            <Milestones
              reached={reachedCount}
              total={MILESTONES.length}
              label={t('dimtsachin.milestone.dots', {
                reached: reachedCount,
                total: MILESTONES.length,
              })}
            />
            <span className="tabular text-small text-plum-muted">
              {t('dimtsachin.milestone.next', { next: formatNumber(next, language) })}
            </span>
          </div>
        </div>
      ) : null}
      {reached ? (
        <Badge tone="success" className="self-start">
          {t('dimtsachin.milestone.reached', { count: formatNumber(reached, language) })}
        </Badge>
      ) : null}

      <SolidarityNotice />
      <GateSheet
        open={gate.gateProps.open || serverBlocked}
        onClose={() => {
          gate.gateProps.onClose()
          setServerBlocked(false)
        }}
      />
    </section>
  )
}
