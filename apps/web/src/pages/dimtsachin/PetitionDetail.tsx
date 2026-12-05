import { useState } from 'react'
import { Building2, Clock, FlaskConical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { GateSheet } from '@/features/dimtsachin/components/GateSheet'
import { usePetition, useSign } from '@/features/dimtsachin/hooks'
import { pickText } from '@/features/dimtsachin/schemas'
import { daysLeft } from '@/features/dimtsachin/time'
import { isGateError, useGatedAction } from '@/features/dimtsachin/useGate'
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber'
import { isLanguage } from '@/i18n'
import { formatDate, formatNumber } from '@/i18n/format'
import { errorMessage } from '@/lib/api/client'

/** One petition: the text in both languages, the target, signatures against the goal, and a Sign button (verified users, once). */
export default function PetitionDetail() {
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const petition = usePetition(id)
  const sign = useSign(id)
  const shown = useAnimatedNumber(petition.data?.count ?? 0)

  const [serverBlocked, setServerBlocked] = useState(false)
  const toggle = () =>
    petition.data &&
    sign.mutate(
      { signed: !petition.data.signed, key: crypto.randomUUID() },
      { onError: (error) => isGateError(error) && setServerBlocked(true) },
    )
  const gate = useGatedAction(toggle)

  if (petition.isPending) {
    return (
      <SkeletonGroup className="mx-auto flex max-w-2xl flex-col gap-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-48 w-full rounded-card" />
      </SkeletonGroup>
    )
  }
  if (petition.isError) return <ErrorState onRetry={() => void petition.refetch()} />

  const data = petition.data
  const days = daysLeft(data.deadline)
  const closed = data.status === 'closed' || days === 0
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge icon={Clock}>
            {days > 0
              ? t('dimtsachin.petition.daysLeft', { count: days })
              : t('dimtsachin.petition.ended')}
          </Badge>
          {data.demo ? <Badge icon={FlaskConical}>{t('dimtsachin.demo')}</Badge> : null}
        </div>
        <h2 className="text-h1">{pickText(data.title, language)}</h2>
      </div>

      <p className="max-w-[65ch] whitespace-pre-wrap text-body">{pickText(data.body, language)}</p>

      <p className="flex items-start gap-2 text-body">
        <Icon icon={Building2} size="inline" className="mt-1 shrink-0 text-plum-muted" />
        <span>
          <span className="text-small text-plum-muted">{t('dimtsachin.target')}</span>
          <span className="block">{data.targetInstitution}</span>
        </span>
      </p>

      <section
        aria-labelledby="sign-title"
        className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
      >
        <h2 id="sign-title" className="sr-only">
          {t('dimtsachin.petition.signTitle')}
        </h2>
        <p className="tabular font-display text-display">{formatNumber(shown, language)}</p>
        <ProgressBar value={data.count} max={data.goal} label={t('dimtsachin.petition.progress')} />
        <p className="tabular text-small text-plum-muted">
          {t('dimtsachin.petition.of', {
            count: formatNumber(data.count, language),
            goal: formatNumber(data.goal, language),
          })}
        </p>
        {closed ? (
          <p className="text-body text-plum-muted">{t('dimtsachin.petition.closed')}</p>
        ) : (
          <Button
            variant={data.signed ? 'secondary' : 'primary'}
            loading={sign.isPending}
            onClick={gate.run}
            fullWidth
          >
            {data.signed ? t('dimtsachin.petition.withdraw') : t('dimtsachin.petition.sign')}
          </Button>
        )}
        {sign.isError && !isGateError(sign.error) ? (
          <ErrorText>{errorMessage(sign.error)}</ErrorText>
        ) : null}
        <p className="text-small text-plum-muted">{t('dimtsachin.petition.once')}</p>
        <GateSheet
          open={gate.gateProps.open || serverBlocked}
          onClose={() => {
            gate.gateProps.onClose()
            setServerBlocked(false)
          }}
        />
      </section>

      {data.response ? (
        <Card tone="peach" className="flex flex-col gap-2">
          <h2>{t('dimtsachin.petition.response')}</h2>
          <p className="tabular text-small text-plum-muted">
            {formatDate(new Date(data.response.createdAt), language)}
          </p>
          <p className="text-body">{data.response.body}</p>
        </Card>
      ) : null}
    </div>
  )
}
