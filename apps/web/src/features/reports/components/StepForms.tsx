import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { FieldValues, Resolver, UseFormWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Textarea } from '@/components/ui/Textarea'
import {
  CHANNELS,
  DESCRIPTION_LIMIT,
  IMPACT_KINDS,
  INCIDENT_TYPES,
  INVOLVED_KINDS,
  NOTE_LIMIT,
  OUTCOME_KINDS,
} from '../options'
import type { Channel, IncidentType, InvolvedKind } from '../options'
import {
  happenedStepSchema,
  impactStepSchema,
  incidentStepSchema,
  involvedStepSchema,
  outcomeStepSchema,
  todayIso,
} from '../schemas'
import type { ReportDraft } from '../schemas'
import { ChoiceChips } from './ChoiceChips'
import { TimelineEditor } from './TimelineEditor'
import { VoiceRecorder } from './VoiceRecorder'

export interface StepProps {
  draft: ReportDraft
  update: (patch: Partial<ReportDraft>) => void
  onNext: () => void
  onBack?: () => void
}

/** Back and Next under every step. Next submits the step's form, which sits above it. */
function StepFooter({
  formId,
  onBack,
  nextLabel,
}: {
  formId: string
  onBack?: () => void
  nextLabel?: string
}) {
  const { t } = useTranslation()
  return (
    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
      {onBack ? (
        <Button variant="secondary" onClick={onBack}>
          {t('common.back')}
        </Button>
      ) : (
        <span />
      )}
      <Button type="submit" form={formId}>
        {nextLabel ?? t('common.next')}
      </Button>
    </div>
  )
}

/** Writes every change in a step's form back to the draft, which saves itself (FR-REP-02). */
function useAutosaveForm<T extends FieldValues>(
  watch: UseFormWatch<T>,
  update: StepProps['update'],
) {
  useEffect(() => {
    const subscription = watch((values) => update(values as Partial<ReportDraft>))
    return () => subscription.unsubscribe()
  }, [watch, update])
}

function useMessage() {
  const { t } = useTranslation()
  return (message?: string) => (message ? t(message as never) : undefined)
}

/* ---------------------------------------------------------------- 1. What and when */

type IncidentValues = Pick<
  ReportDraft,
  'incidentType' | 'channel' | 'whenKind' | 'date' | 'time' | 'dateTo'
>

export function IncidentStep({ draft, update, onNext }: StepProps) {
  const { t } = useTranslation()
  const message = useMessage()
  const form = useForm<IncidentValues>({
    resolver: zodResolver(incidentStepSchema) as unknown as Resolver<IncidentValues>,
    defaultValues: {
      incidentType: draft.incidentType,
      channel: draft.channel,
      whenKind: draft.whenKind,
      date: draft.date,
      time: draft.time,
      dateTo: draft.dateTo,
    },
  })
  const { control, register, handleSubmit, watch, formState } = form
  useAutosaveForm(watch, update)
  const period = useWatch({ control, name: 'whenKind' }) === 'period'

  return (
    <>
      <form
        id="step-incident"
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) =>
          void handleSubmit(() => {
            update({ step: Math.max(draft.step, 2) })
            onNext()
          })(event)
        }
      >
        <Controller
          control={control}
          name="incidentType"
          render={({ field, fieldState }) => (
            <ChoiceChips
              legend={t('reports.fields.incidentType')}
              options={INCIDENT_TYPES.map((value) => ({
                value,
                label: t(`reports.incidentTypes.${value}`),
              }))}
              selected={field.value ? [field.value] : []}
              onToggle={(value) => field.onChange(value as IncidentType)}
              error={message(fieldState.error?.message)}
            />
          )}
        />
        <Controller
          control={control}
          name="channel"
          render={({ field, fieldState }) => (
            <ChoiceChips
              legend={t('reports.fields.channel')}
              options={CHANNELS.map((value) => ({ value, label: t(`reports.channels.${value}`) }))}
              selected={field.value ? [field.value] : []}
              onToggle={(value) => field.onChange(value as Channel)}
              error={message(fieldState.error?.message)}
            />
          )}
        />
        <Controller
          control={control}
          name="whenKind"
          render={({ field }) => (
            <RadioGroup
              legend={t('reports.fields.when')}
              name="whenKind"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'exact', label: t('reports.when.exact') },
                { value: 'period', label: t('reports.when.period') },
              ]}
            />
          )}
        />
        <Input
          type="date"
          max={todayIso()}
          label={period ? t('reports.fields.dateFrom') : t('reports.fields.date')}
          error={message(formState.errors.date?.message)}
          {...register('date')}
        />
        {period ? (
          <Input
            type="date"
            max={todayIso()}
            label={t('reports.fields.dateTo')}
            error={message(formState.errors.dateTo?.message)}
            {...register('dateTo')}
          />
        ) : (
          <Input type="time" label={t('reports.fields.time')} optional {...register('time')} />
        )}
      </form>
      <StepFooter formId="step-incident" />
    </>
  )
}

/* ---------------------------------------------------------------- 2. Who */

type InvolvedValues = Pick<ReportDraft, 'involvedKind' | 'involvedDetail'>

export function InvolvedStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const message = useMessage()
  const form = useForm<InvolvedValues>({
    resolver: zodResolver(involvedStepSchema) as unknown as Resolver<InvolvedValues>,
    defaultValues: { involvedKind: draft.involvedKind, involvedDetail: draft.involvedDetail },
  })
  const { control, register, handleSubmit, watch, formState } = form
  useAutosaveForm(watch, update)
  const kind = useWatch({ control, name: 'involvedKind' })

  return (
    <>
      <form
        id="step-involved"
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) =>
          void handleSubmit(() => {
            update({ step: Math.max(draft.step, 3) })
            onNext()
          })(event)
        }
      >
        <Controller
          control={control}
          name="involvedKind"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-1">
              <RadioGroup
                legend={t('reports.fields.involved')}
                name="involvedKind"
                value={field.value || undefined}
                onChange={(value) => field.onChange(value as InvolvedKind)}
                options={INVOLVED_KINDS.map((value) => ({
                  value,
                  label: t(`reports.involved.${value}.label`),
                  description: t(`reports.involved.${value}.hint`),
                }))}
              />
              {fieldState.error ? (
                <p role="alert" className="text-small text-danger-text">
                  {message(fieldState.error.message)}
                </p>
              ) : null}
            </div>
          )}
        />
        {kind && kind !== 'unknown' ? (
          <Input
            label={kind === 'handle' ? t('reports.fields.handle') : t('reports.fields.person')}
            helper={t('reports.fields.involvedHelper')}
            maxLength={200}
            autoComplete="off"
            error={message(formState.errors.involvedDetail?.message)}
            {...register('involvedDetail')}
          />
        ) : null}
      </form>
      <StepFooter formId="step-involved" onBack={onBack} />
    </>
  )
}

/* ---------------------------------------------------------------- 3. What happened */

type HappenedValues = Pick<ReportDraft, 'description'>

export function HappenedStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const message = useMessage()
  const form = useForm<HappenedValues>({
    resolver: zodResolver(happenedStepSchema) as unknown as Resolver<HappenedValues>,
    defaultValues: { description: draft.description },
  })
  const { register, handleSubmit, watch, formState } = form
  useAutosaveForm(watch, update)

  return (
    <>
      <form
        id="step-happened"
        noValidate
        onSubmit={(event) =>
          void handleSubmit(() => {
            update({ step: Math.max(draft.step, 4) })
            onNext()
          })(event)
        }
      >
        <Textarea
          label={t('reports.fields.description')}
          helper={t('reports.fields.descriptionHelper')}
          maxLength={DESCRIPTION_LIMIT}
          rows={8}
          error={message(formState.errors.description?.message)}
          {...register('description')}
        />
      </form>
      {/* Outside the form, so pressing Enter in these fields never submits the step. */}
      <div className="mt-6 flex flex-col gap-6">
        <VoiceRecorder
          draftId={draft.id}
          value={draft.voiceNote}
          onChange={(voiceNote) => update({ voiceNote })}
        />
        <TimelineEditor entries={draft.timeline} onChange={(timeline) => update({ timeline })} />
      </div>
      <StepFooter formId="step-happened" onBack={onBack} />
    </>
  )
}

/* ---------------------------------------------------------------- 4. Impact, 5. Outcome */

type ImpactValues = Pick<ReportDraft, 'impactKinds' | 'impactNote'>

export function ImpactStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const message = useMessage()
  const form = useForm<ImpactValues>({
    resolver: zodResolver(impactStepSchema) as unknown as Resolver<ImpactValues>,
    defaultValues: { impactKinds: draft.impactKinds, impactNote: draft.impactNote },
  })
  const { control, register, handleSubmit, watch, formState } = form
  useAutosaveForm(watch, update)

  return (
    <>
      <form
        id="step-impact"
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) =>
          void handleSubmit(() => {
            update({ step: Math.max(draft.step, 5) })
            onNext()
          })(event)
        }
      >
        <Controller
          control={control}
          name="impactKinds"
          render={({ field }) => (
            <ChoiceChips
              legend={t('reports.fields.impact')}
              helper={t('reports.fields.impactHelper')}
              options={IMPACT_KINDS.map((value) => ({
                value,
                label: t(`reports.impact.${value}`),
              }))}
              selected={field.value}
              onToggle={(value) => {
                const kind = value as (typeof IMPACT_KINDS)[number]
                field.onChange(
                  field.value.includes(kind)
                    ? field.value.filter((item) => item !== kind)
                    : [...field.value, kind],
                )
              }}
            />
          )}
        />
        <Textarea
          label={t('reports.fields.impactNote')}
          optional
          maxLength={NOTE_LIMIT}
          rows={4}
          error={message(formState.errors.impactNote?.message)}
          {...register('impactNote')}
        />
      </form>
      <StepFooter formId="step-impact" onBack={onBack} />
    </>
  )
}

type OutcomeValues = Pick<ReportDraft, 'outcomeKinds' | 'outcomeNote'>

export function OutcomeStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const message = useMessage()
  const form = useForm<OutcomeValues>({
    resolver: zodResolver(outcomeStepSchema) as unknown as Resolver<OutcomeValues>,
    defaultValues: { outcomeKinds: draft.outcomeKinds, outcomeNote: draft.outcomeNote },
  })
  const { control, register, handleSubmit, watch, formState } = form
  useAutosaveForm(watch, update)

  return (
    <>
      <form
        id="step-outcome"
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) =>
          void handleSubmit(() => {
            update({ step: Math.max(draft.step, 6) })
            onNext()
          })(event)
        }
      >
        <Controller
          control={control}
          name="outcomeKinds"
          render={({ field }) => (
            <ChoiceChips
              legend={t('reports.fields.outcome')}
              helper={t('reports.fields.outcomeHelper')}
              options={OUTCOME_KINDS.map((value) => ({
                value,
                label: t(`reports.outcome.${value}`),
              }))}
              selected={field.value}
              onToggle={(value) => {
                const kind = value as (typeof OUTCOME_KINDS)[number]
                field.onChange(
                  field.value.includes(kind)
                    ? field.value.filter((item) => item !== kind)
                    : [...field.value, kind],
                )
              }}
            />
          )}
        />
        <Textarea
          label={t('reports.fields.outcomeNote')}
          optional
          maxLength={NOTE_LIMIT}
          rows={4}
          error={message(formState.errors.outcomeNote?.message)}
          {...register('outcomeNote')}
        />
      </form>
      <StepFooter formId="step-outcome" onBack={onBack} nextLabel={t('reports.review.goReview')} />
    </>
  )
}
