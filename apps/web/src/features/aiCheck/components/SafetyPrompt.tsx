import { OctagonAlert, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { useSosStore } from '@/store/sos'
import type { Severity } from '../schemas'

interface SafetyPromptProps {
  severity: Severity
  onContinue: () => void
  onSaveReport: () => void
  saving: boolean
}

/**
 * Shown before a High or Critical result (FR-AI-08): help first, details second. The
 * person can always carry on to the result.
 */
export function SafetyPrompt({ severity, onContinue, onSaveReport, saving }: SafetyPromptProps) {
  const { t } = useTranslation()
  const openSos = useSosStore((state) => state.openSos)
  const critical = severity === 'critical'
  return (
    <Card role="alert" className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <Icon
          icon={critical ? OctagonAlert : TriangleAlert}
          size="feature"
          className="shrink-0 text-danger"
        />
        <div>
          <h2>{t('aiCheck.prompt.title')}</h2>
          <p className="mt-2 text-body">{t('aiCheck.prompt.body')}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Button fullWidth onClick={openSos}>
          {t('aiCheck.prompt.sos')}
        </Button>
        <Link to="/support" className={buttonClasses({ variant: 'secondary', fullWidth: true })}>
          {t('aiCheck.prompt.support')}
        </Link>
        <Button variant="secondary" fullWidth loading={saving} onClick={onSaveReport}>
          {t('aiCheck.prompt.report')}
        </Button>
        <Button variant="ghost" fullWidth onClick={onContinue}>
          {t('aiCheck.prompt.continue')}
        </Button>
      </div>
    </Card>
  )
}
