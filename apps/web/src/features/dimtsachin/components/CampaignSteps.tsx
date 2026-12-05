import { useRef, useState } from 'react'
import { ImagePlus, Lightbulb, Lock, ShieldCheck, Trash2, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SolidarityNotice } from '@/components/safety/SolidarityNotice'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { Chip } from '@/components/ui/Chip'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Skeleton } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { Toggle } from '@/components/ui/Toggle'
import { ChoiceChips } from '@/features/reports/components/ChoiceChips'
import { reportsApi } from '@/features/reports/api'
import { useReports } from '@/features/reports/hooks'
import { isLanguage, LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES } from '@/i18n'
import type { Language } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { errorMessage } from '@/lib/api/client'
import { compressImage } from '@/lib/files'
import { useSessionStore } from '@/store/session'
import {
  BODY_LIMIT,
  CAMPAIGN_TYPES,
  CATEGORIES,
  MAX_CAMPAIGN_IMAGES,
  TARGET_LIMIT,
  TITLE_LIMIT,
} from '../constants'
import type { CampaignType, Category } from '../constants'
import type { CampaignDraft } from '../draft'
import { useRedactSuggest, useRewrite } from '../hooks'
import { allDecided, applyDecisions } from '../redaction'
import { ImageRedactor } from './ImageRedactor'
import { SpanReview } from './SpanReview'

export interface StepProps {
  draft: CampaignDraft
  update: (patch: Partial<CampaignDraft>) => void
  onNext: () => void
  onBack?: () => void
}

function Footer({
  onBack,
  onNext,
  nextLabel,
  nextDisabled,
  loading,
}: {
  onBack?: () => void
  onNext: () => void
  nextLabel?: string
  nextDisabled?: boolean
  loading?: boolean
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
      <Button onClick={onNext} disabled={nextDisabled} loading={loading}>
        {nextLabel ?? t('common.next')}
      </Button>
    </div>
  )
}

/** Only these words come across from a report. Everything else stays private (plan 3.4.1). */
const CATEGORY_FOR_INCIDENT: Record<string, Category> = {
  harassment: 'harassment',
  threat: 'harassment',
  hate: 'harassment',
  stalking: 'harassment',
  impersonation: 'impersonation',
  blackmail: 'blackmail',
  ncii: 'blackmail',
  scam: 'other',
  other: 'other',
}

/* ---------------------------------------------------------------- 1. Source */

export function SourceStep({ draft, update, onNext }: StepProps) {
  const { t, i18n } = useTranslation()
  const language: Language = isLanguage(i18n.language) ? i18n.language : 'am'
  const reports = useReports()
  const [choosing, setChoosing] = useState<string | null>(null)
  const [error, setError] = useState<unknown>(null)

  const fromReport = async (id: string) => {
    setChoosing(id)
    setError(null)
    try {
      const report = await reportsApi.get(id)
      update({
        sourceReportId: id,
        language,
        // The written description only: the names you gave, evidence and timeline stay private.
        body: report.description.slice(0, BODY_LIMIT),
        category: CATEGORY_FOR_INCIDENT[report.incidentType] ?? 'other',
        type: 'individual',
        review: null,
        decisions: {},
        publicTitle: '',
        publicBody: '',
        step: Math.max(draft.step, 2),
      })
      onNext()
    } catch (failure) {
      setError(failure)
      setChoosing(null)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Card tone="peach" className="flex items-start gap-3">
        <Icon icon={Lock} size="inline" className="mt-1 shrink-0" />
        <p className="text-small">{t('dimtsachin.wizard.source.note')}</p>
      </Card>

      <Button
        variant="secondary"
        fullWidth
        onClick={() => {
          update({ sourceReportId: null, language, step: Math.max(draft.step, 2) })
          onNext()
        }}
      >
        {t('dimtsachin.wizard.source.scratch')}
      </Button>

      <div>
        <h3 className="mb-2 text-label text-plum-muted">
          {t('dimtsachin.wizard.source.fromReport')}
        </h3>
        {reports.isPending ? <Skeleton className="h-16 w-full rounded-card" /> : null}
        {reports.data && reports.data.length === 0 ? (
          <p className="text-body text-plum-muted">{t('dimtsachin.wizard.source.noReports')}</p>
        ) : null}
        <ul className="flex flex-col gap-2">
          {reports.data?.map((report) => (
            <li key={report.id}>
              <button
                type="button"
                disabled={choosing !== null}
                onClick={() => void fromReport(report.id)}
                className="flex w-full flex-col rounded-card border border-line bg-surface p-4 text-start transition-colors duration-150 hover:bg-peach disabled:opacity-60"
              >
                <span className="tabular font-semibold">{report.reference}</span>
                <span className="text-small text-plum-muted">
                  {t(`reports.incidentTypes.${report.incidentType}`)} ·{' '}
                  {formatDate(new Date(report.createdAt), language)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 2. Type */

export function TypeStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  return (
    <>
      <div className="flex flex-col gap-6">
        <RadioGroup
          legend={t('dimtsachin.wizard.type.legend')}
          name="campaign-type"
          value={draft.type || undefined}
          onChange={(value) => update({ type: value as CampaignType })}
          options={CAMPAIGN_TYPES.map((value) => ({
            value,
            label: t(`dimtsachin.wizard.type.${value}.label`),
            description: t(`dimtsachin.wizard.type.${value}.hint`),
          }))}
        />
        <ChoiceChips
          legend={t('dimtsachin.wizard.type.category')}
          options={CATEGORIES.map((value) => ({
            value,
            label: t(`dimtsachin.categories.${value}`),
          }))}
          selected={draft.category ? [draft.category] : []}
          onToggle={(value) => update({ category: value as Category })}
        />
      </div>
      <Footer
        onBack={onBack}
        onNext={() => {
          update({ step: Math.max(draft.step, 3) })
          onNext()
        }}
        nextDisabled={!draft.type || !draft.category}
      />
    </>
  )
}

/* ---------------------------------------------------------------- 3. Message */

export function MessageStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const rewrite = useRewrite()
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({})
  const [suggestion, setSuggestion] = useState<string | null>(null)

  /** Changing the words means the privacy review has to be done again. */
  const edit = (patch: Partial<CampaignDraft>) =>
    update({ ...patch, review: null, decisions: {}, publicTitle: '', publicBody: '' })

  const next = () => {
    const found = {
      title:
        draft.title.trim().length < 5 ? t('dimtsachin.wizard.message.errors.title') : undefined,
      body: draft.body.trim().length < 30 ? t('dimtsachin.wizard.message.errors.body') : undefined,
    }
    setErrors(found)
    if (found.title || found.body) return
    update({ step: Math.max(draft.step, 4) })
    onNext()
  }

  return (
    <>
      <div className="flex flex-col gap-5">
        <div
          role="group"
          aria-label={t('dimtsachin.wizard.message.language')}
          className="flex gap-2"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <Chip
              key={lang}
              selected={draft.language === lang}
              onClick={() => update({ language: lang })}
              lang={lang}
            >
              {LANGUAGE_NATIVE_NAMES[lang]}
            </Chip>
          ))}
        </div>
        <Input
          label={t('dimtsachin.wizard.message.title')}
          maxLength={TITLE_LIMIT}
          value={draft.title}
          error={errors.title}
          onChange={(event) => edit({ title: event.target.value })}
        />
        <Textarea
          label={t('dimtsachin.wizard.message.body')}
          helper={t('dimtsachin.wizard.message.bodyHint')}
          maxLength={BODY_LIMIT}
          rows={9}
          value={draft.body}
          error={errors.body}
          onChange={(event) => edit({ body: event.target.value })}
        />

        <div className="flex flex-col gap-3">
          <Button
            variant="secondary"
            icon={Lightbulb}
            loading={rewrite.isPending}
            disabled={draft.body.trim().length < 10}
            onClick={() =>
              rewrite.mutate(
                { text: draft.body, language: draft.language },
                { onSuccess: (result) => setSuggestion(result.suggestion) },
              )
            }
            className="self-start"
          >
            {t('dimtsachin.wizard.message.suggest')}
          </Button>
          {rewrite.isError ? <ErrorText>{errorMessage(rewrite.error)}</ErrorText> : null}
          {suggestion !== null ? (
            <Card tone="peach" className="flex flex-col gap-3">
              <Badge icon={Lightbulb}>{t('dimtsachin.wizard.message.suggestionLabel')}</Badge>
              <p className="text-small text-plum-muted">
                {t('dimtsachin.wizard.message.suggestionNote')}
              </p>
              <Textarea
                label={t('dimtsachin.wizard.message.suggestionEdit')}
                rows={6}
                maxLength={BODY_LIMIT}
                value={suggestion}
                onChange={(event) => setSuggestion(event.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    edit({ body: suggestion })
                    setSuggestion(null)
                  }}
                >
                  {t('dimtsachin.wizard.message.useSuggestion')}
                </Button>
                <Button variant="ghost" onClick={() => setSuggestion(null)}>
                  {t('dimtsachin.wizard.message.rejectSuggestion')}
                </Button>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
      <Footer onBack={onBack} onNext={next} />
    </>
  )
}

/* ---------------------------------------------------------------- 4. Redaction */

export function RedactionStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const suggest = useRedactSuggest()
  const picker = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState<File | null>(null)
  const review = draft.review

  const decide = (id: string, decision: CampaignDraft['decisions'][string] | null) => {
    const next = { ...draft.decisions }
    if (decision) next[id] = decision
    else delete next[id]
    update({ decisions: next })
  }

  const decided =
    review !== null &&
    allDecided(review.spans.title, draft.decisions) &&
    allDecided(review.spans.body, draft.decisions)

  const finish = () => {
    if (!review) return
    const words = (kind: string) => t(`dimtsachin.redaction.placeholder.${kind as 'name'}`)
    update({
      publicTitle: applyDecisions(review.title, review.spans.title, draft.decisions, words),
      publicBody: applyDecisions(review.body, review.spans.body, draft.decisions, words),
      step: Math.max(draft.step, 5),
    })
    onNext()
  }

  const pickImage = async (file: File | undefined) => {
    if (!file) return
    setEditing(await compressImage(file))
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <Card tone="peach" className="flex items-start gap-3">
          <Icon icon={TriangleAlert} size="inline" className="mt-1 shrink-0 text-amber" />
          <p className="text-small">{t('dimtsachin.redaction.intro')}</p>
        </Card>

        {review ? (
          <>
            <SpanReview
              label={t('dimtsachin.wizard.message.title')}
              source={review.title}
              spans={review.spans.title}
              decisions={draft.decisions}
              onDecide={decide}
            />
            <SpanReview
              label={t('dimtsachin.wizard.message.body')}
              source={review.body}
              spans={review.spans.body}
              decisions={draft.decisions}
              onDecide={decide}
            />
            <p className="text-small text-plum-muted">{t('dimtsachin.redaction.readYourself')}</p>
          </>
        ) : (
          <Button
            icon={ShieldCheck}
            loading={suggest.isPending}
            onClick={() =>
              suggest.mutate(
                { title: draft.title, body: draft.body },
                {
                  onSuccess: (spans) =>
                    update({
                      review: { title: draft.title, body: draft.body, spans },
                      decisions: {},
                    }),
                },
              )
            }
            className="self-start"
          >
            {t('dimtsachin.redaction.check')}
          </Button>
        )}
        {suggest.isError ? <ErrorText>{errorMessage(suggest.error)}</ErrorText> : null}

        <section aria-labelledby="img-title" className="flex flex-col gap-3">
          <div>
            <h3 id="img-title" className="text-label text-plum">
              {t('dimtsachin.image.sectionTitle')}{' '}
              <span className="font-normal text-plum-muted">{t('ui.input.optional')}</span>
            </h3>
            <p className="text-small text-plum-muted">
              {t('dimtsachin.image.sectionHint', { max: MAX_CAMPAIGN_IMAGES })}
            </p>
          </div>
          {draft.images.length > 0 ? (
            <ul className="grid grid-cols-3 gap-2">
              {draft.images.map((image) => (
                <li key={image.id} className="relative">
                  <img
                    src={image.dataUrl}
                    alt={t('dimtsachin.imageAlt')}
                    className="aspect-square w-full rounded-btn border border-line object-cover"
                  />
                  <button
                    type="button"
                    aria-label={t('common.delete')}
                    onClick={() =>
                      update({ images: draft.images.filter((item) => item.id !== image.id) })
                    }
                    className="absolute end-1 top-1 inline-flex size-9 items-center justify-center rounded-full bg-plum text-cream"
                  >
                    <Icon icon={Trash2} size="badge" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <input
            ref={picker}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              void pickImage(event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <Button
            variant="secondary"
            icon={ImagePlus}
            disabled={draft.images.length >= MAX_CAMPAIGN_IMAGES}
            onClick={() => picker.current?.click()}
            className="self-start"
          >
            {t('dimtsachin.image.add')}
          </Button>
        </section>
      </div>

      <ImageRedactor
        file={editing}
        onCancel={() => setEditing(null)}
        onDone={(dataUrl) => {
          update({
            images: [...draft.images, { id: crypto.randomUUID().slice(0, 6), dataUrl }],
            includeImages: true,
          })
          setEditing(null)
        }}
      />
      <Footer
        onBack={onBack}
        onNext={finish}
        nextDisabled={!decided}
        nextLabel={decided || !review ? undefined : t('dimtsachin.redaction.decideAll')}
      />
    </>
  )
}

/* ---------------------------------------------------------------- 5. Visibility */

export function VisibilityStep({ draft, update, onNext, onBack }: StepProps) {
  const { t } = useTranslation()
  const alias = useSessionStore((state) => state.user?.alias)
  return (
    <>
      <div className="flex flex-col gap-6">
        <RadioGroup
          legend={t('dimtsachin.wizard.visibility.identity')}
          name="identity"
          value={draft.identity}
          onChange={(value) => update({ identity: value as CampaignDraft['identity'] })}
          options={[
            {
              value: 'anonymous',
              label: t('dimtsachin.wizard.visibility.anonymous'),
              description: t('dimtsachin.wizard.visibility.anonymousHint'),
            },
            {
              value: 'alias',
              label: alias
                ? t('dimtsachin.wizard.visibility.alias', { name: alias })
                : t('dimtsachin.wizard.visibility.aliasNone'),
              description: t('dimtsachin.wizard.visibility.aliasHint'),
            },
          ]}
        />
        {draft.identity === 'alias' && !alias ? (
          <p className="text-small text-danger-text" role="alert">
            {t('dimtsachin.wizard.visibility.aliasMissing')}
          </p>
        ) : null}
        <Toggle
          checked={draft.includeImages && draft.images.length > 0}
          disabled={draft.images.length === 0}
          onChange={(value) => update({ includeImages: value })}
          description={
            draft.images.length === 0
              ? t('dimtsachin.wizard.visibility.noImages')
              : t('dimtsachin.wizard.visibility.imagesHint')
          }
        >
          {t('dimtsachin.wizard.visibility.images')}
        </Toggle>
        <Input
          label={t('dimtsachin.wizard.visibility.target')}
          helper={t('dimtsachin.wizard.visibility.targetHint')}
          optional
          maxLength={TARGET_LIMIT}
          value={draft.target}
          onChange={(event) => update({ target: event.target.value })}
        />
      </div>
      <Footer
        onBack={onBack}
        onNext={() => {
          update({ step: Math.max(draft.step, 6) })
          onNext()
        }}
        nextDisabled={draft.identity === 'alias' && !alias}
      />
    </>
  )
}

/* ---------------------------------------------------------------- 6. Consent and submit */

export function ConsentStep({
  draft,
  update,
  onBack,
  onReview,
  onSubmit,
  pending,
  error,
}: Omit<StepProps, 'onNext'> & {
  onReview: () => void
  onSubmit: () => void
  pending: boolean
  error: unknown
}) {
  const { t, i18n } = useTranslation()
  const language: Language = isLanguage(i18n.language) ? i18n.language : 'am'
  const alias = useSessionStore((state) => state.user?.alias)
  const all = draft.consents.public && draft.consents.moderation && draft.consents.withdraw
  // Details the person chose to keep will be published as written. Say so, plainly, before she agrees.
  const kept = draft.review
    ? [...draft.review.spans.title, ...draft.review.spans.body].filter(
        (span) => draft.decisions[span.id]?.action === 'dismissed',
      )
    : []
  const keptKinds = [
    ...new Set(kept.map((span) => t(`dimtsachin.redaction.kinds.${span.kind}`))),
  ].join(', ')
  const set = (key: keyof CampaignDraft['consents'], value: boolean) =>
    update({ consents: { ...draft.consents, [key]: value } })

  return (
    <>
      <div className="flex flex-col gap-5">
        <section
          aria-labelledby="preview-title"
          className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
        >
          <h3 id="preview-title" className="text-label text-plum-muted">
            {t('dimtsachin.wizard.consent.preview')}
          </h3>
          <div className="flex flex-wrap gap-2">
            {draft.category ? <Badge>{t(`dimtsachin.categories.${draft.category}`)}</Badge> : null}
            <Badge>{t('dimtsachin.status.pending_review')}</Badge>
          </div>
          <h2 className="text-h2">{draft.publicTitle}</h2>
          <p className="whitespace-pre-wrap break-words text-body">{draft.publicBody}</p>
          {draft.includeImages && draft.images.length > 0 ? (
            <ul className="grid grid-cols-3 gap-2">
              {draft.images.map((image) => (
                <li key={image.id}>
                  <img
                    src={image.dataUrl}
                    alt={t('dimtsachin.imageAlt')}
                    className="aspect-square w-full rounded-btn border border-line object-cover"
                  />
                </li>
              ))}
            </ul>
          ) : null}
          <p className="text-small text-plum-muted">
            {draft.identity === 'alias' && alias
              ? t('dimtsachin.sharedBy', { name: alias })
              : t('dimtsachin.sharedAnonymously')}
            {draft.target.trim() ? ` · ${t('dimtsachin.target')}: ${draft.target.trim()}` : ''}
          </p>
          <SolidarityNotice />
        </section>

        {kept.length > 0 ? (
          <Card role="alert" tone="peach" className="flex flex-col gap-3">
            <p className="flex items-start gap-2 text-body">
              <Icon icon={TriangleAlert} size="inline" className="mt-1 shrink-0 text-amber" />
              {t('dimtsachin.wizard.consent.kept', { list: keptKinds })}
            </p>
            <Button variant="secondary" onClick={onReview} className="self-start">
              {t('dimtsachin.wizard.consent.keptAction')}
            </Button>
          </Card>
        ) : null}

        <p className="text-small text-plum-muted">
          {t('dimtsachin.wizard.consent.onlyThis', { date: formatDate(new Date(), language) })}
        </p>

        <fieldset className="flex flex-col">
          <legend className="mb-1 text-label text-plum">
            {t('dimtsachin.wizard.consent.legend')}
          </legend>
          <Checkbox
            checked={draft.consents.public}
            onChange={(event) => set('public', event.target.checked)}
          >
            {t('dimtsachin.wizard.consent.public')}
          </Checkbox>
          <Checkbox
            checked={draft.consents.moderation}
            onChange={(event) => set('moderation', event.target.checked)}
          >
            {t('dimtsachin.wizard.consent.moderation')}
          </Checkbox>
          <Checkbox
            checked={draft.consents.withdraw}
            onChange={(event) => set('withdraw', event.target.checked)}
          >
            {t('dimtsachin.wizard.consent.withdraw')}
          </Checkbox>
        </fieldset>
        {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      </div>
      <Footer
        onBack={onBack}
        onNext={onSubmit}
        nextLabel={t('dimtsachin.wizard.consent.submit')}
        nextDisabled={!all}
        loading={pending}
      />
    </>
  )
}
