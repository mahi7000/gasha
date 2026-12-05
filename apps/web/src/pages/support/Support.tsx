import { LifeBuoy, PhoneCall, Search, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { buttonClasses } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { IconTile } from '@/components/ui/IconTile'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { EMERGENCY_NUMBERS_VERIFIED, EMERGENCY_SERVICES } from '@/config/emergency'
import { OrgCard } from '@/features/support/components/OrgCard'
import { useOrganisations } from '@/features/support/hooks'
import { CITIES, NEEDS, SUPPORT_LANGUAGES } from '@/features/support/schemas'
import type { City, Need, SupportFilters, SupportLanguage } from '@/features/support/schemas'
import { LANGUAGE_NATIVE_NAMES } from '@/i18n'
import { cn } from '@/utils/cn'

const pick = <T extends string>(options: readonly T[], value: string | null): T | '' =>
  options.find((option) => option === value) ?? ''

/** Support directory (FR-SUP-01 to 05, 09): emergency numbers first, then a searchable, filterable list. */
export default function Support() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const filters: SupportFilters = {
    q: params.get('q') ?? '',
    need: pick<Need>(NEEDS, params.get('need')),
    city: pick<City>(CITIES, params.get('city')),
    language: pick<SupportLanguage>(SUPPORT_LANGUAGES, params.get('language')),
  }
  const orgs = useOrganisations(filters)

  // Filters live in the address, so a link such as /support?need=legal opens already filtered.
  const setFilter = (key: keyof SupportFilters, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <section
        aria-labelledby="emergency-title"
        className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
      >
        <h2 id="emergency-title" className="flex items-center gap-2">
          <Icon icon={PhoneCall} size="inline" className="text-danger" />
          {t('support.emergency.title')}
        </h2>
        <ul className="grid gap-2 sm:grid-cols-3">
          {EMERGENCY_SERVICES.map((service) => (
            <li key={service.id}>
              <a
                href={`tel:${service.number}`}
                className={buttonClasses({ variant: 'secondary', fullWidth: true })}
              >
                {t(`sos.services.${service.id}`)} <span className="tabular">{service.number}</span>
              </a>
            </li>
          ))}
        </ul>
        {EMERGENCY_NUMBERS_VERIFIED ? null : (
          <p className="text-small text-plum-muted">{t('support.emergency.unverified')}</p>
        )}
      </section>

      <Link
        to="/support/help-me-choose"
        className="flex items-start gap-3 rounded-card bg-lavender-soft p-5 transition hover:brightness-[0.97]"
      >
        <IconTile icon={Sparkles} tone="lavender" />
        <span className="min-w-0 flex-1">
          <span className="block text-h2 font-semibold">{t('screens.helpMe')}</span>
          <span className="mt-1 block text-small text-plum-muted">
            {t('support.helpMe.teaser')}
          </span>
        </span>
      </Link>

      <section aria-labelledby="directory-title" className="flex flex-col gap-4">
        <h2 id="directory-title">{t('support.directory')}</h2>
        <Input
          type="search"
          label={t('support.search.label')}
          helper={t('support.search.helper')}
          value={filters.q}
          autoComplete="off"
          onChange={(event) => setFilter('q', event.target.value)}
        />
        <div
          role="group"
          aria-label={t('support.filters.need')}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
        >
          {NEEDS.map((need) => (
            <Chip
              key={need}
              selected={filters.need === need}
              onClick={() => setFilter('need', filters.need === need ? '' : need)}
              className="shrink-0"
            >
              {t(`support.needs.${need}`)}
            </Chip>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('support.filters.city')}
            value={filters.city}
            onChange={(event) => setFilter('city', event.target.value)}
            options={[
              { value: '', label: t('support.filters.anyCity') },
              ...CITIES.map((city) => ({ value: city, label: t(`support.cities.${city}`) })),
            ]}
          />
          <Select
            label={t('support.filters.language')}
            value={filters.language}
            onChange={(event) => setFilter('language', event.target.value)}
            options={[
              { value: '', label: t('support.filters.anyLanguage') },
              ...SUPPORT_LANGUAGES.map((lang) => ({
                value: lang,
                label: LANGUAGE_NATIVE_NAMES[lang as 'am' | 'en'] ?? t(`support.languages.${lang}`),
              })),
            ]}
          />
        </div>

        <div
          className={cn('flex flex-col gap-3', orgs.isPlaceholderData && 'opacity-60')}
          aria-busy={orgs.isFetching}
        >
          {orgs.isPending ? (
            <SkeletonGroup className="flex flex-col gap-3">
              <Skeleton className="h-24 w-full rounded-card" />
              <Skeleton className="h-24 w-full rounded-card" />
            </SkeletonGroup>
          ) : null}
          {orgs.isError ? <ErrorState onRetry={() => void orgs.refetch()} /> : null}
          {orgs.data && orgs.data.length === 0 ? (
            <EmptyState
              icon={Search}
              title={t('support.empty.title')}
              description={t('support.empty.body')}
            />
          ) : null}
          {orgs.data?.map((org) => (
            <OrgCard key={org.id} org={org} />
          ))}
        </div>
      </section>

      <p className="flex items-start gap-2 text-small text-plum-muted">
        <Icon icon={LifeBuoy} size="inline" className="mt-0.5 shrink-0" />
        {t('support.footer')}
      </p>
    </div>
  )
}
