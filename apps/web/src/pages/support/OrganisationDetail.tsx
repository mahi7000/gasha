import { FlaskConical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { OrgActions } from '@/features/support/components/OrgActions'
import { DemoBadge, VerifiedBadge } from '@/features/support/components/OrgCard'
import { useOrgName } from '@/features/support/useOrgName'
import { useOrganisation } from '@/features/support/hooks'
import { isStale } from '@/features/support/schemas'
import { LANGUAGE_NATIVE_NAMES } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { ApiError } from '@/lib/api/client'

/** One organisation: everything the directory knows, with the ways to reach it (FR-SUP-02/04). */
export default function OrganisationDetail() {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const name = useOrgName()
  const org = useOrganisation(id)

  if (org.isPending) {
    return (
      <SkeletonGroup className="mx-auto flex max-w-xl flex-col gap-4">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </SkeletonGroup>
    )
  }
  if (org.isError) {
    const missing = org.error instanceof ApiError && org.error.status === 404
    return (
      <ErrorState
        description={missing ? t('errors.not_found') : undefined}
        onRetry={() => void org.refetch()}
      />
    )
  }

  const data = org.data
  const languages = data.languages
    .map((lang) =>
      lang === 'am' || lang === 'en' ? LANGUAGE_NATIVE_NAMES[lang] : t(`support.languages.${lang}`),
    )
    .join(', ')
  const rows: Array<[string, string]> = [
    [t('support.detail.services'), data.needs.map((need) => t(`support.needs.${need}`)).join(', ')],
    [t('support.detail.languages'), languages],
    [t('support.detail.city'), t(`support.cities.${data.city}`)],
    [t('support.detail.hours'), data.hours[name.language]],
    [t('support.detail.cost'), t(`support.cost.${data.cost}`)],
    [t('support.detail.lastVerified'), formatDate(new Date(data.lastVerified), name.language)],
  ]

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div>
        <h2 className="text-h1">{name.primary(data)}</h2>
        <p className="text-body text-plum-muted">{name.secondary(data)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <VerifiedBadge org={data} />
          {data.demo ? <DemoBadge /> : null}
        </div>
      </div>

      {data.demo ? (
        <Card tone="peach" className="flex items-start gap-3">
          <Icon icon={FlaskConical} size="inline" className="mt-1 shrink-0" />
          <p className="text-small">{t('support.detail.demoNote')}</p>
        </Card>
      ) : null}
      {isStale(data.lastVerified) ? (
        <Card role="alert" tone="peach">
          <p className="text-small">{t('support.detail.staleNote')}</p>
        </Card>
      ) : null}

      <OrgActions org={data} />

      <Card>
        <dl className="divide-y divide-line">
          {rows.map(([label, value]) => (
            <div key={label} className="py-3 first:pt-0 last:pb-0">
              <dt className="text-small text-plum-muted">{label}</dt>
              <dd className="mt-0.5 text-body">{value}</dd>
            </div>
          ))}
          {data.email ? (
            <div className="py-3">
              <dt className="text-small text-plum-muted">{t('support.detail.email')}</dt>
              <dd className="mt-0.5 break-all text-body">{data.email}</dd>
            </div>
          ) : null}
          {data.website ? (
            <div className="pt-3">
              <dt className="text-small text-plum-muted">{t('support.detail.website')}</dt>
              <dd className="mt-0.5 break-all text-body">{data.website}</dd>
            </div>
          ) : null}
        </dl>
      </Card>
    </div>
  )
}
