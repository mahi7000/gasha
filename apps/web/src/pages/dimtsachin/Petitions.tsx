import { NavLink } from 'react-router'
import { ScrollText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { PetitionCard } from '@/features/dimtsachin/components/PetitionCard'
import { usePetitions } from '@/features/dimtsachin/hooks'
import { cn } from '@/utils/cn'

const tabClass = (active: boolean) =>
  cn(
    'inline-flex min-h-11 items-center rounded-full px-4 text-label transition-colors duration-150',
    active ? 'bg-magenta-soft text-magenta-strong' : 'text-plum hover:bg-peach',
  )

/** Active petitions published by organisations, with goal progress and deadline (FR-DIM-08). */
export default function Petitions() {
  const { t } = useTranslation()
  const petitions = usePetitions()
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <nav aria-label={t('screens.dimtsachin')} className="flex flex-wrap gap-1">
        <NavLink to="/dimtsachin" end className={({ isActive }) => tabClass(isActive)}>
          {t('dimtsachin.tabs.campaigns')}
        </NavLink>
        <NavLink to="/dimtsachin/petitions" className={({ isActive }) => tabClass(isActive)}>
          {t('screens.petitions')}
        </NavLink>
        <NavLink to="/dimtsachin/mine" className={({ isActive }) => tabClass(isActive)}>
          {t('screens.myCampaigns')}
        </NavLink>
      </nav>
      <p className="text-body text-plum-muted">{t('dimtsachin.petition.intro')}</p>
      {petitions.isPending ? (
        <SkeletonGroup className="flex flex-col gap-3">
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </SkeletonGroup>
      ) : null}
      {petitions.isError ? <ErrorState onRetry={() => void petitions.refetch()} /> : null}
      {petitions.data && petitions.data.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title={t('dimtsachin.petition.empty.title')}
          description={t('dimtsachin.petition.empty.body')}
        />
      ) : null}
      {petitions.data?.map((petition) => (
        <PetitionCard key={petition.id} petition={petition} />
      ))}
    </div>
  )
}
