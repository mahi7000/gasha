import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { ErrorText } from '@/components/ui/Field'
import { Sheet } from '@/components/ui/Sheet'
import { Skeleton } from '@/components/ui/Skeleton'
import { isLanguage } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { errorMessage } from '@/lib/api/client'
import { usePartners, useRevokeShare, useShareReport } from '../hooks'
import type { Report } from '../schemas'

/**
 * Sharing is opt-in and per organisation (FR-REP-12): an explicit yes, the date of it
 * recorded, and a button to take it back at any time.
 */
export function ShareWithOrganisation({ report }: { report: Report }) {
  const { t, i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  const partners = usePartners()
  const share = useShareReport(report.id)
  const revoke = useRevokeShare(report.id)
  const [choosing, setChoosing] = useState<{ id: string; name: string } | null>(null)
  const [agreed, setAgreed] = useState(false)

  const name = (id: string) => {
    const partner = partners.data?.find((item) => item.id === id)
    return partner ? partner.name[language] : id
  }
  const sharedIds = new Set(report.shares.map((item) => item.orgId))
  const available = (partners.data ?? []).filter((partner) => !sharedIds.has(partner.id))

  const close = () => {
    setChoosing(null)
    setAgreed(false)
    share.reset()
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-small text-plum-muted">{t('share.intro')}</p>

      {report.shares.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {report.shares.map((item) => (
            <li
              key={item.orgId}
              className="flex items-center gap-3 rounded-btn border border-line bg-surface p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-body">{name(item.orgId)}</p>
                <p className="tabular text-small text-plum-muted">
                  {t('share.since', { date: formatDate(new Date(item.consentAt), language) })}
                </p>
              </div>
              <Button
                variant="danger"
                loading={revoke.isPending && revoke.variables === item.orgId}
                onClick={() => revoke.mutate(item.orgId)}
              >
                {t('share.revoke')}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {revoke.isError ? <ErrorText>{errorMessage(revoke.error)}</ErrorText> : null}

      {partners.isPending ? <Skeleton className="h-12 w-full" /> : null}
      {available.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {available.map((partner) => (
            <li key={partner.id} className="flex items-center gap-3">
              <span className="min-w-0 flex-1 text-body">{partner.name[language]}</span>
              <Button
                variant="secondary"
                onClick={() => setChoosing({ id: partner.id, name: partner.name[language] })}
              >
                {t('share.share')}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      <Sheet
        open={choosing !== null}
        onClose={close}
        title={t('share.consent.title', { name: choosing?.name ?? '' })}
      >
        <div className="flex flex-col gap-4">
          <p className="text-body">{t('share.consent.body')}</p>
          <Checkbox checked={agreed} onChange={(event) => setAgreed(event.target.checked)}>
            {t('share.consent.agree', { name: choosing?.name ?? '' })}
          </Checkbox>
          {share.isError ? <ErrorText>{errorMessage(share.error)}</ErrorText> : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={close}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={!agreed}
              loading={share.isPending}
              onClick={() => choosing && share.mutate(choosing.id, { onSuccess: close })}
            >
              {t('share.consent.confirm')}
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
