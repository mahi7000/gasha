import { useState } from 'react'
import {
  CircleCheck,
  Info,
  OctagonAlert,
  ShieldCheck,
  Tag,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge, SeverityBadge } from '@/components/ui/Badge'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { errorMessage } from '@/lib/api/client'
import { useSosStore } from '@/store/sos'
import { cn } from '@/utils/cn'
import { useAiFeedback } from '../hooks'
import { isAiReason, isAiStep } from '../schemas'
import type { AiStepCode, Analysis } from '../schemas'
import { HighlightedText } from './HighlightedText'

/** Where a piece of advice leads, when it leads anywhere (FR-AI-07). */
const STEP_LINKS: Partial<Record<AiStepCode, string>> = {
  preserve_evidence: '/reports/new',
  contact_support: '/support',
  contact_police: '/support',
  impersonation_guide: '/protection/impersonation',
  link_checker: '/protection/link-check',
  secure_accounts: '/protection/checkup',
  document_pattern: '/reports/new',
  dimtsachin: '/dimtsachin',
  read_lessons: '/learn',
}

interface ResultViewProps {
  analysis: Analysis
  onSaveReport: () => void
  saving: boolean
  saveError: unknown
  onClear: () => void
}

export function ResultView({
  analysis,
  onSaveReport,
  saving,
  saveError,
  onClear,
}: ResultViewProps) {
  const { t } = useTranslation()
  const openSos = useSosStore((state) => state.openSos)
  const feedback = useAiFeedback()
  const [answered, setAnswered] = useState(false)

  const { result, text } = analysis
  const category = result.labels[0]?.category ?? 'none'
  const serious = result.severity === 'high' || result.severity === 'critical'
  const steps = result.next_steps.filter(isAiStep)
  const noticed = result.highlights.filter((item) => isAiReason(item.reason))

  const answer = (helpful: boolean) => {
    setAnswered(true)
    feedback.mutate({ helpful, category, severity: result.severity })
  }

  return (
    <div className="flex flex-col gap-5">
      {result.severity === 'critical' ? (
        <div className="flex flex-col gap-3 rounded-card border border-danger bg-surface p-5">
          <p className="flex items-start gap-2 text-body font-semibold">
            <Icon icon={OctagonAlert} size="inline" className="mt-0.5 shrink-0 text-danger" />
            {t('aiCheck.critical.summary')}
          </p>
          <Button fullWidth onClick={openSos}>
            {t('aiCheck.prompt.sos')}
          </Button>
        </div>
      ) : null}

      <Card className="flex flex-col gap-4">
        <h2>{t('aiCheck.result.title')}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge icon={Tag}>{t(`aiCheck.categories.${category}.name`)}</Badge>
          {category === 'none' ? (
            <Badge tone="success" icon={CircleCheck}>
              {t('aiCheck.result.noAbuse')}
            </Badge>
          ) : (
            <SeverityBadge level={result.severity} />
          )}
        </div>
        <div>
          <p className="text-small text-plum-muted">
            {t('aiCheck.result.confidence', { value: Math.round(result.confidence * 100) })}
          </p>
          <ProgressBar
            value={Math.round(result.confidence * 100)}
            label={t('aiCheck.result.confidenceLabel')}
            className="mt-1"
          />
        </div>
        <p className="text-body">{t(`aiCheck.categories.${category}.explain`)}</p>
        {result.explanation ? <p className="text-body">{result.explanation}</p> : null}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2>{t('aiCheck.result.message')}</h2>
        <HighlightedText text={text} highlights={result.highlights} />
        {noticed.length > 0 ? (
          <div className="border-t border-line pt-3">
            <h3 className="text-label text-plum-muted">{t('aiCheck.result.noticed')}</h3>
            <ul className="mt-2 flex flex-col gap-2 text-body">
              {noticed.map((item) =>
                isAiReason(item.reason) ? (
                  <li key={`${item.start}-${item.end}`}>
                    <q className="font-semibold">{text.slice(item.start, item.end)}</q>
                    {' — '}
                    {t(`aiCheck.reasons.${item.reason}`)}
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ) : null}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2>{t('aiCheck.result.nextSteps')}</h2>
        <ul className="flex flex-col gap-3">
          {steps.map((code) => {
            const to = STEP_LINKS[code]
            return (
              <li key={code} className="flex items-start gap-3">
                <Icon
                  icon={ShieldCheck}
                  size="inline"
                  className="mt-1 shrink-0 text-magenta-strong"
                />
                <span className="min-w-0 flex-1 text-body">{t(`aiCheck.steps.${code}`)}</span>
                {to ? (
                  <Link to={to} className={buttonClasses({ variant: 'ghost' })}>
                    {t('aiCheck.result.go')}
                  </Link>
                ) : code === 'sos' ? (
                  <Button variant="ghost" onClick={openSos}>
                    {t('aiCheck.result.go')}
                  </Button>
                ) : null}
              </li>
            )
          })}
        </ul>
      </Card>

      {serious ? (
        <Card tone="peach" className="flex flex-col gap-3">
          <p className="text-body">{t('aiCheck.traces.body')}</p>
          <Button variant="secondary" onClick={onClear} className="self-start">
            {t('aiCheck.traces.clear')}
          </Button>
        </Card>
      ) : null}

      <Card tone="peach" className="flex items-start gap-3">
        <Icon icon={Info} size="inline" className="mt-1 shrink-0 text-info" />
        <p className="text-small">{t('aiCheck.disclaimer')}</p>
      </Card>

      <div className="flex flex-col gap-2">
        <p className="text-label">{t('aiCheck.feedback.question')}</p>
        {answered ? (
          <p role="status" className="text-body text-plum-muted">
            {t('aiCheck.feedback.thanks')}
          </p>
        ) : (
          <div className="flex gap-2">
            <Button variant="secondary" icon={ThumbsUp} onClick={() => answer(true)}>
              {t('aiCheck.feedback.yes')}
            </Button>
            <Button variant="secondary" icon={ThumbsDown} onClick={() => answer(false)}>
              {t('aiCheck.feedback.no')}
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {saveError ? <ErrorText>{errorMessage(saveError)}</ErrorText> : null}
        <Button fullWidth loading={saving} onClick={onSaveReport}>
          {t('aiCheck.result.saveReport')}
        </Button>
        <Button variant="secondary" fullWidth onClick={onClear}>
          {t('aiCheck.result.another')}
        </Button>
        <p className={cn('text-center text-small text-plum-muted')}>{t('aiCheck.notStored')}</p>
      </div>
    </div>
  )
}
