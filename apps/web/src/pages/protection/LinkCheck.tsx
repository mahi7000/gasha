import { useState } from 'react'
import { OctagonAlert, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { MOCKS_ENABLED } from '@/config/demo'
import { useCheckLink } from '@/features/protection/hooks'
import { isLinkReason } from '@/features/protection/schemas'
import type { LinkVerdict } from '@/features/protection/schemas'
import { errorMessage } from '@/lib/api/client'
import { cn } from '@/utils/cn'

/** Icon, colour and words together, so the verdict never relies on colour alone (guide 10). */
const VERDICTS: Record<LinkVerdict['verdict'], { icon: LucideIcon; iconClass: string }> = {
  safe: { icon: ShieldCheck, iconClass: 'text-success' },
  suspicious: { icon: TriangleAlert, iconClass: 'text-amber' },
  dangerous: { icon: OctagonAlert, iconClass: 'text-danger' },
}

/** Paste a link, get Safe, Suspicious or Dangerous with a plain explanation (FR-PROT-04). */
export default function LinkCheck() {
  const { t } = useTranslation()
  const [url, setUrl] = useState('')
  const check = useCheckLink()
  const result = check.data

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (url.trim()) check.mutate(url.trim())
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <p className="text-body text-plum-muted">{t('protection.link.intro')}</p>

      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Input
          type="text"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="off"
          label={t('protection.link.label')}
          helper={t('protection.link.helper')}
          value={url}
          onChange={(event) => {
            setUrl(event.target.value)
            if (check.data || check.isError) check.reset()
          }}
        />
        {check.isError ? <ErrorText>{errorMessage(check.error)}</ErrorText> : null}
        <Button type="submit" fullWidth loading={check.isPending} disabled={!url.trim()}>
          {t('protection.link.check')}
        </Button>
      </form>

      {result ? (
        <Card role="status" className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <Icon
              icon={VERDICTS[result.verdict].icon}
              size="feature"
              className={cn('shrink-0', VERDICTS[result.verdict].iconClass)}
            />
            <div className="min-w-0">
              <h2>{t(`protection.link.verdict.${result.verdict}.title`)}</h2>
              <p className="mt-1 text-body">
                {t(`protection.link.verdict.${result.verdict}.summary`)}
              </p>
              <p className="mt-2 break-all text-small text-plum-muted">
                {t('protection.link.host', { host: result.host })}
              </p>
            </div>
          </div>

          {result.reasons.length > 0 ? (
            <div>
              <h3 className="text-label text-plum-muted">{t('protection.link.reasonsTitle')}</h3>
              <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 text-body">
                {result.reasons.filter(isLinkReason).map((code) => (
                  <li key={code}>{t(`protection.link.reasons.${code}`)}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {result.verdict === 'dangerous' ? (
            <Link
              to="/reports/new"
              className={buttonClasses({ variant: 'secondary', fullWidth: true })}
            >
              {t('protection.link.report')}
            </Link>
          ) : null}
        </Card>
      ) : null}

      {MOCKS_ENABLED ? (
        <p className="text-small text-plum-muted">{t('protection.link.demoNote')}</p>
      ) : null}
    </div>
  )
}
