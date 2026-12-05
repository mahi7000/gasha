import { useEffect, useState } from 'react'
import { CircleCheck, Info, ShieldCheck } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { buttonClasses, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { Stepper } from '@/components/ui/Stepper'
import { dimtsachinApi } from '@/features/dimtsachin/api'
import {
  ConsentStep,
  MessageStep,
  RedactionStep,
  SourceStep,
  TypeStep,
  VisibilityStep,
} from '@/features/dimtsachin/components/CampaignSteps'
import { GateSheet } from '@/features/dimtsachin/components/GateSheet'
import { StatusBadge } from '@/features/dimtsachin/components/StatusBadge'
import { buildPublishPayload, deleteCampaignDraft } from '@/features/dimtsachin/draft'
import { dimKeys } from '@/features/dimtsachin/hooks'
import type { Campaign } from '@/features/dimtsachin/schemas'
import { useCampaignDraft } from '@/features/dimtsachin/useCampaignDraft'
import { useGatedAction, usePhoneGate } from '@/features/dimtsachin/useGate'
import { SaveIndicator } from '@/features/reports/components/SaveIndicator'
import { cn } from '@/utils/cn'

const STEP_KEYS = ['source', 'type', 'message', 'redaction', 'visibility', 'consent'] as const

/** Turns a picture's data address back into a file to send. */
const toBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob()

function Submitted({ campaign }: { campaign: Campaign }) {
  const { t } = useTranslation()
  return (
    <Card role="status" className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
      <Icon icon={CircleCheck} size="feature" className="text-success" />
      <h2>{t('dimtsachin.wizard.sent.title')}</h2>
      <StatusBadge status={campaign.status} />
      <p className="text-body text-plum-muted">{t('dimtsachin.wizard.sent.body')}</p>
      <Link to="/dimtsachin/mine" className={buttonClasses({ fullWidth: true })}>
        {t('screens.myCampaigns')}
      </Link>
      <Link
        to="/dimtsachin"
        className={cn(buttonClasses({ variant: 'secondary', fullWidth: true }))}
      >
        {t('screens.dimtsachin')}
      </Link>
    </Card>
  )
}

/**
 * Start a campaign in six steps (FR-DIM-01 to 03): source, type, words, privacy review, visibility, consent.
 * Everything is saved on the device, encrypted, as the person goes. Only the reviewed, redacted text is sent.
 */
export default function NewCampaign() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const gate = usePhoneGate()
  const verify = useGatedAction(() => undefined)
  const [params, setParams] = useSearchParams()
  const requestedId = params.get('draft')
  const { draft, update, flush, discard, saveState } = useCampaignDraft(requestedId)
  const [chosenStep, setChosenStep] = useState<number | null>(null)
  const [sent, setSent] = useState<Campaign | null>(null)

  const step = Math.min(Math.max(chosenStep ?? draft?.step ?? 1, 1), 6)

  useEffect(() => {
    if (saveState === 'saved' && draft && !requestedId)
      setParams({ draft: draft.id }, { replace: true })
  }, [saveState, draft, requestedId, setParams])

  const goTo = (next: number) => {
    setChosenStep(next)
    void flush()
    window.scrollTo({ top: 0 })
  }

  const submit = useMutation({
    mutationFn: async () => {
      if (!draft) throw new Error('No draft')
      await flush()
      const payload = buildPublishPayload(draft)
      if (!payload) throw new Error('The campaign is not complete.')
      const saved = draft.campaignId
        ? await dimtsachinApi.edit(draft.campaignId, payload)
        : await dimtsachinApi.create(payload)
      // Only the covered copies go, and only when the person chose to include them.
      if (!draft.campaignId && payload.includeMedia) {
        for (const image of draft.images)
          await dimtsachinApi.addMedia(saved.id, await toBlob(image.dataUrl))
      }
      return dimtsachinApi.submit(saved.id)
    },
    onSuccess: async (campaign) => {
      discard()
      if (draft) await deleteCampaignDraft(draft.id)
      await client.invalidateQueries({ queryKey: dimKeys.all })
      setSent(campaign)
      window.scrollTo({ top: 0 })
    },
  })

  if (!gate.verified) {
    return (
      <Card className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
        <Icon icon={ShieldCheck} size="feature" className="text-magenta-strong" />
        <h2>{t('dimtsachin.gate.createTitle')}</h2>
        <p className="text-body text-plum-muted">{t('dimtsachin.gate.createBody')}</p>
        <Button fullWidth onClick={verify.openGate}>
          {t('dimtsachin.gate.verifyTitle')}
        </Button>
        <GateSheet {...verify.gateProps} />
      </Card>
    )
  }
  if (sent) return <Submitted campaign={sent} />
  if (!draft) {
    return (
      <SkeletonGroup className="mx-auto flex max-w-xl flex-col gap-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full rounded-card" />
      </SkeletonGroup>
    )
  }

  const common = {
    draft,
    update,
    onNext: () => goTo(step + 1),
    onBack: step > 1 ? () => goTo(step - 1) : undefined,
  }
  const key = STEP_KEYS[step - 1] ?? 'source'
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Stepper current={step} total={6} />
        <SaveIndicator state={saveState} />
      </div>
      <Card tone="peach" className="flex items-start gap-3">
        <Icon icon={Info} size="inline" className="mt-1 shrink-0" />
        <p className="text-small">{t('dimtsachin.wizard.privacy')}</p>
      </Card>
      <div>
        <h2>{t(`dimtsachin.wizard.steps.${key}.title`)}</h2>
        <p className="mt-1 text-body text-plum-muted">{t(`dimtsachin.wizard.steps.${key}.hint`)}</p>
      </div>
      {step === 1 ? <SourceStep {...common} /> : null}
      {step === 2 ? <TypeStep {...common} /> : null}
      {step === 3 ? <MessageStep {...common} /> : null}
      {step === 4 ? <RedactionStep {...common} /> : null}
      {step === 5 ? <VisibilityStep {...common} /> : null}
      {step === 6 ? (
        <ConsentStep
          draft={draft}
          update={update}
          onBack={() => goTo(5)}
          onReview={() => goTo(4)}
          onSubmit={() => submit.mutate()}
          pending={submit.isPending}
          error={submit.error}
        />
      ) : null}
    </div>
  )
}
