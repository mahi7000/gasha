import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, ShieldCheck } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Spinner } from '@/components/ui/Spinner'
import { Textarea } from '@/components/ui/Textarea'
import { MOCKS_ENABLED } from '@/config/demo'
import { AI_TEXT_LIMIT } from '@/config/limits'
import { ConsentSheet } from '@/features/aiCheck/components/ConsentSheet'
import { ResultView } from '@/features/aiCheck/components/ResultView'
import { SafetyPrompt } from '@/features/aiCheck/components/SafetyPrompt'
import { useAiConsent, useClassify, useOcr } from '@/features/aiCheck/hooks'
import type { Analysis } from '@/features/aiCheck/schemas'
import { createDraftFromAi } from '@/features/reports/fromAi'
import { isLanguage } from '@/i18n'
import { errorMessage } from '@/lib/api/client'
import { compressImage } from '@/lib/files'
import { useSensitiveDraft, useSensitiveStore } from '@/store/sensitive'
import { useSessionStore } from '@/store/session'

const MIN_TEXT = 3

/** Keeps the 4-second "taking longer" message out of the main component. */
function AnalysingView() {
  const { t } = useTranslation()
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 4000)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <Card
      role="status"
      aria-busy="true"
      className="flex flex-col items-center gap-4 py-10 text-center"
    >
      <Spinner />
      <p className="text-body">{t('aiCheck.analysing')}</p>
      {slow ? <p className="text-small text-plum-muted">{t('aiCheck.slow')}</p> : null}
    </Card>
  )
}

/**
 * AI Check (FR-AI-01 to 14): paste a message or a screenshot, review the text, get a
 * category, severity and next steps. What is typed and the result stay in memory only,
 * so Quick Exit and the app lock erase them; nothing is saved unless the person saves it.
 */
export default function AiCheck() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const user = useSessionStore((state) => state.user)
  const clearDraft = useSensitiveStore((state) => state.clearDraft)

  const [text, setText] = useSensitiveDraft('aiCheck.text', '')
  const [analysis, setAnalysis] = useSensitiveDraft<Analysis | null>('aiCheck.analysis', null)
  const [promptDone, setPromptDone] = useState(false)
  const [consentOpen, setConsentOpen] = useState(false)
  const [fromScreenshot, setFromScreenshot] = useState(false)

  const classify = useClassify()
  const ocr = useOcr()
  const consent = useAiConsent()
  const pickRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)

  const uiLanguage = isLanguage(i18n.language) ? i18n.language : 'am'

  // Text shared from another app arrives in the address (Web Share Target). Take it,
  // then clear it from the address so it does not stay in the browser history.
  useEffect(() => {
    if (params.get('shared') !== '1') return
    const shared = [params.get('title'), params.get('text'), params.get('url')]
      .filter(Boolean)
      .join('\n')
      .slice(0, AI_TEXT_LIMIT)
    if (shared) setText(shared)
    setParams({}, { replace: true })
  }, [params, setParams, setText])

  const saveReport = useMutation({
    mutationFn: () => {
      if (!analysis) throw new Error('No result to save.')
      return createDraftFromAi({
        text: analysis.text,
        category: analysis.result.labels[0]?.category ?? 'none',
        severity: analysis.result.severity,
      })
    },
    onSuccess: (draftId) => void navigate(`/reports/new?draft=${draftId}`),
  })

  const clearAll = () => {
    clearDraft('aiCheck.analysis')
    clearDraft('aiCheck.text')
    setFromScreenshot(false)
    classify.reset()
    ocr.reset()
  }

  const analyse = () => {
    const submitted = text.trim()
    classify.mutate(
      { text: submitted, uiLanguage },
      {
        onSuccess: (result) => {
          setAnalysis({ text: submitted, result })
          setPromptDone(false)
        },
      },
    )
  }

  const requestAnalysis = () => {
    if (user?.aiConsent) analyse()
    else setConsentOpen(true)
  }

  const pickImage = async (file: File | undefined) => {
    if (!file) return
    const image = await compressImage(file)
    ocr.mutate(image, {
      onSuccess: ({ text: extracted }) => {
        setText(
          (text.trim() ? `${text.trim()}\n\n${extracted}` : extracted).slice(0, AI_TEXT_LIMIT),
        )
        setFromScreenshot(true)
      },
    })
  }

  if (classify.isPending) return <AnalysingView />

  if (analysis) {
    const serious = analysis.result.severity === 'high' || analysis.result.severity === 'critical'
    return (
      <div className="mx-auto max-w-2xl">
        {serious && !promptDone ? (
          <SafetyPrompt
            severity={analysis.result.severity}
            onContinue={() => setPromptDone(true)}
            onSaveReport={() => saveReport.mutate()}
            saving={saveReport.isPending}
          />
        ) : (
          <ResultView
            analysis={analysis}
            onSaveReport={() => saveReport.mutate()}
            saving={saveReport.isPending}
            saveError={saveReport.error}
            onClear={clearAll}
          />
        )}
      </div>
    )
  }

  const ready = text.trim().length >= MIN_TEXT && !ocr.isPending

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <p className="text-body text-plum-muted">{t('aiCheck.intro')}</p>

      <Textarea
        label={t('aiCheck.textLabel')}
        helper={t('aiCheck.textHelper')}
        maxLength={AI_TEXT_LIMIT}
        rows={8}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setFromScreenshot(false)
        }}
      />

      {fromScreenshot ? (
        <Card tone="peach" role="status">
          <p className="text-body">{t('aiCheck.ocr.review')}</p>
          {MOCKS_ENABLED ? (
            <p className="mt-1 text-small text-plum-muted">{t('aiCheck.ocr.demo')}</p>
          ) : null}
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input
          ref={pickRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            void pickImage(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(event) => {
            void pickImage(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <Button
          variant="secondary"
          icon={ImagePlus}
          disabled={ocr.isPending}
          onClick={() => pickRef.current?.click()}
        >
          {t('aiCheck.screenshot')}
        </Button>
        <Button
          variant="secondary"
          icon={Camera}
          disabled={ocr.isPending}
          onClick={() => cameraRef.current?.click()}
        >
          {t('aiCheck.camera')}
        </Button>
      </div>

      {ocr.isPending ? (
        <p role="status" className="flex items-center gap-2 text-small text-plum-muted">
          <Spinner /> {t('aiCheck.ocr.reading')}
        </p>
      ) : null}
      {ocr.isError ? <ErrorText>{errorMessage(ocr.error)}</ErrorText> : null}
      {classify.isError ? <ErrorText>{errorMessage(classify.error)}</ErrorText> : null}

      <Button fullWidth disabled={!ready} onClick={requestAnalysis}>
        {t('aiCheck.analyse')}
      </Button>

      <p className="flex items-start gap-2 text-small text-plum-muted">
        <Icon icon={ShieldCheck} size="inline" className="mt-0.5 shrink-0" />
        {t('aiCheck.notStored')}
      </p>

      <ConsentSheet
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        pending={consent.isPending}
        error={consent.error}
        onAgree={() =>
          consent.mutate(undefined, {
            onSuccess: () => {
              setConsentOpen(false)
              analyse()
            },
          })
        }
      />
    </div>
  )
}
