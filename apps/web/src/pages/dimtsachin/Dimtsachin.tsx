import { useEffect, useRef } from 'react'
import { Megaphone, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useSearchParams } from 'react-router'
import { SolidarityNotice } from '@/components/safety/SolidarityNotice'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Select } from '@/components/ui/Select'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { CampaignCard } from '@/features/dimtsachin/components/CampaignCard'
import { CATEGORIES, SORTS } from '@/features/dimtsachin/constants'
import type { Category, Sort } from '@/features/dimtsachin/constants'
import { useCampaignFeed } from '@/features/dimtsachin/hooks'
import { cn } from '@/utils/cn'

const tabClass = (active: boolean) =>
  cn(
    'inline-flex min-h-11 items-center rounded-full px-4 text-label transition-colors duration-150',
    active ? 'bg-magenta-soft text-magenta-strong' : 'text-plum hover:bg-peach',
  )

/** Dimtsachin: the public feed of moderated campaigns (FR-DIM-05). Filters and sort live in the address. */
export default function Dimtsachin() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const category = (CATEGORIES as readonly string[]).includes(params.get('category') ?? '')
    ? (params.get('category') as Category)
    : ''
  const sort: Sort = (SORTS as readonly string[]).includes(params.get('sort') ?? '')
    ? (params.get('sort') as Sort)
    : 'trending'
  const feed = useCampaignFeed(category, sort)
  const items = feed.data?.pages.flatMap((page) => page.items) ?? []

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  // Load the next page when the end of the list scrolls into view.
  const sentinel = useRef<HTMLDivElement>(null)
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed
  useEffect(() => {
    const node = sentinel.current
    if (!node || !hasNextPage) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !isFetchingNextPage) void fetchNextPage()
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      {/* The one gradient surface on this screen (style guide 2.3). */}
      <section className="gradient-hero flex flex-col gap-3 rounded-card p-5 text-ink">
        <h2 className="font-display text-h1">{t('dimtsachin.hero.title')}</h2>
        <p className="text-body">{t('dimtsachin.hero.body')}</p>
        <Link to="/dimtsachin/campaigns/new" className={cn(buttonClasses(), 'self-start')}>
          <Plus size={24} aria-hidden="true" />
          {t('dimtsachin.start')}
        </Link>
      </section>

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

      <div className="flex flex-col gap-3">
        <div
          role="group"
          aria-label={t('dimtsachin.filters.category')}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
        >
          <Chip
            selected={category === ''}
            onClick={() => setParam('category', '')}
            className="shrink-0"
          >
            {t('dimtsachin.filters.all')}
          </Chip>
          {CATEGORIES.map((value) => (
            <Chip
              key={value}
              selected={category === value}
              onClick={() => setParam('category', category === value ? '' : value)}
              className="shrink-0"
            >
              {t(`dimtsachin.categories.${value}`)}
            </Chip>
          ))}
        </div>
        <Select
          label={t('dimtsachin.filters.sort')}
          value={sort}
          onChange={(event) =>
            setParam('sort', event.target.value === 'trending' ? '' : event.target.value)
          }
          options={SORTS.map((value) => ({ value, label: t(`dimtsachin.sorts.${value}`) }))}
        />
      </div>

      <SolidarityNotice />

      <div className="flex flex-col gap-3">
        {feed.isPending ? (
          <SkeletonGroup className="flex flex-col gap-3">
            <Skeleton className="h-32 w-full rounded-card" />
            <Skeleton className="h-32 w-full rounded-card" />
            <Skeleton className="h-32 w-full rounded-card" />
          </SkeletonGroup>
        ) : null}
        {feed.isError ? <ErrorState onRetry={() => void feed.refetch()} /> : null}
        {feed.data && items.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title={t('dimtsachin.empty.title')}
            description={t('dimtsachin.empty.body')}
          />
        ) : null}
        {items.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
        {isFetchingNextPage ? <Skeleton className="h-32 w-full rounded-card" /> : null}
        {hasNextPage ? (
          <div ref={sentinel}>
            <Button
              variant="secondary"
              fullWidth
              loading={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
            >
              {t('dimtsachin.loadMore')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
