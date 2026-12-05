import { useEffect, useState } from 'react'
import { Info } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { Stepper } from '@/components/ui/Stepper'
import { toast } from '@/components/ui/Toast'
import {
  HappenedStep,
  ImpactStep,
  IncidentStep,
  InvolvedStep,
  OutcomeStep,
} from '@/features/reports/components/StepForms'
import { ReviewStep, SuccessView } from '@/features/reports/components/ReviewStep'
import { SaveIndicator } from '@/features/reports/components/SaveIndicator'
import { reportKeys } from '@/features/reports/hooks'
import { WIZARD_STEPS } from '@/features/reports/options'
import { isOfflineError, sendDraft } from '@/features/reports/queue'
import type { ReportSummary } from '@/features/reports/schemas'
import { useReportDraft } from '@/features/reports/useReportDraft'
import { ApiError } from '@/lib/api/client'

const STEP_KEYS = ['incident', 'involved', 'happened', 'impact', 'outcome', 'review'] as const

/**
 * The 6-step report wizard (FR-REP-01). Each step is its own form; everything typed is
 * saved on the device, encrypted, as the person goes, so they can stop and come back.
 */
export default function NewReport() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [params, setParams] = useSearchParams()
  const requestedId = params.get('draft')
  const { draft, update, flush, discard, saveState } = useReportDraft(requestedId)
  const [chosenStep, setChosenStep] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState<ReportSummary | null>(null)

  const step = Math.min(Math.max(chosenStep ?? draft?.step ?? 1, 1), WIZARD_STEPS)

  // Once the first save has happened, put the draft id in the address, so a refresh finds it again.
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
      if (!draft) return null
      await flush()
      try {
        // Do not even try without a connection: queue it straight away.
        if (!navigator.onLine) throw new ApiError('network', 0)
        return await sendDraft(draft)
      } catch (error) {
        if (!isOfflineError(error)) throw error
        // No connection: keep the report on the device and send it when one is back.
        update({ queued: true })
        await flush()
        return null
      }
    },
    onSuccess: async (created) => {
      discard()
      if (created) {
        setSubmitted(created)
        window.scrollTo({ top: 0 })
        await client.invalidateQueries({ queryKey: reportKeys.all })
      } else {
        toast.info(t('reports.queue.saved'))
        void navigate('/reports', { replace: true })
      }
    },
  })

  if (submitted)
    return (
      <div className="mx-auto max-w-xl">
        <SuccessView report={submitted} updated={Boolean(draft?.reportId)} />
      </div>
    )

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
  const key = STEP_KEYS[step - 1] ?? 'incident'

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Stepper current={step} total={WIZARD_STEPS} />
        <SaveIndicator state={saveState} />
      </div>

      {draft.aiSummary && step <= 3 ? (
        <Card tone="peach" className="flex items-start gap-3">
          <Icon icon={Info} size="inline" className="mt-1 shrink-0 text-info" />
          <p className="text-small">{t('reports.fromAi')}</p>
        </Card>
      ) : null}

      <div>
        <h2>{t(`reports.steps.${key}.title`)}</h2>
        <p className="mt-1 text-body text-plum-muted">{t(`reports.steps.${key}.hint`)}</p>
      </div>

      {step === 1 ? <IncidentStep {...common} /> : null}
      {step === 2 ? <InvolvedStep {...common} /> : null}
      {step === 3 ? <HappenedStep {...common} /> : null}
      {step === 4 ? <ImpactStep {...common} /> : null}
      {step === 5 ? <OutcomeStep {...common} /> : null}
      {step === 6 ? (
        <ReviewStep
          draft={draft}
          onEdit={goTo}
          onBack={() => goTo(5)}
          onSubmit={() => submit.mutate()}
          pending={submit.isPending}
          error={submit.error}
        />
      ) : null}
    </div>
  )
}
