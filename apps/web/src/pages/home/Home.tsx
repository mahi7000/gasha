import {
  FileText,
  Lightbulb,
  ListChecks,
  Megaphone,
  ScanSearch,
  ShieldCheck,
  Siren,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ScoreRing } from '@/components/safety/ScoreRing'
import { buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { IconTile } from '@/components/ui/IconTile'
import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton'
import { useHome } from '@/features/home/hooks'
import { PLATFORM_NAMES, parseItemId } from '@/features/protection/catalog'
import { useSessionStore } from '@/store/session'
import { useSosStore } from '@/store/sos'
import { cn } from '@/utils/cn'

const TIP_IDS = ['links', 'privacy', 'evidence'] as const
const isTip = (id: string): id is (typeof TIP_IDS)[number] =>
  (TIP_IDS as readonly string[]).includes(id)

function HomeSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-5">
      <Skeleton className="h-52 w-full rounded-card" />
      <Card>
        <SkeletonText lines={3} />
      </Card>
      <Card>
        <SkeletonText lines={2} />
      </Card>
    </SkeletonGroup>
  )
}

const quickActionClass =
  'flex min-h-24 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface p-3 text-center text-label text-plum transition-colors duration-150 hover:bg-peach'

function QuickAction({
  icon,
  label,
  to,
  onClick,
}: {
  icon: LucideIcon
  label: string
  to?: string
  onClick?: () => void
}) {
  const content = (
    <>
      <IconTile icon={icon} />
      {label}
    </>
  )
  return to ? (
    <Link to={to} className={quickActionClass}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={quickActionClass}>
      {content}
    </button>
  )
}

/** Safety score, next step, a tip and quick actions. Real data arrives in Phase 2; the shell uses the mock API. */
export default function Home() {
  const { t } = useTranslation()
  const alias = useSessionStore((state) => state.user?.alias)
  const openSos = useSosStore((state) => state.openSos)
  const home = useHome()

  const greeting = alias ? t('home.greetingNamed', { name: alias }) : t('home.greeting')
  const nextStep = home.data?.nextStep ? parseItemId(home.data.nextStep.id) : null

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">{t('screens.home')}</h1>

      {home.isPending ? <HomeSkeleton /> : null}
      {home.isError ? <ErrorState onRetry={() => void home.refetch()} /> : null}

      {home.data ? (
        <>
          <section
            aria-label={t('home.score.title')}
            className="gradient-hero flex items-center gap-5 rounded-card p-5 text-ink"
          >
            <ScoreRing value={home.data.safetyScore} variant="onGradient" />
            <div className="min-w-0">
              <p className="font-display text-h1">{greeting}</p>
              <p className="mt-1 text-label">{t('home.score.title')}</p>
              <p className="text-small">{t('home.score.hint')}</p>
            </div>
          </section>

          <section aria-labelledby="quick-title">
            <h2 id="quick-title" className="mb-3">
              {t('home.quick.title')}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <QuickAction icon={ScanSearch} label={t('home.quick.aiCheck')} to="/ai-check" />
              <QuickAction icon={FileText} label={t('home.quick.report')} to="/reports/new" />
              <QuickAction icon={ShieldCheck} label={t('home.quick.protection')} to="/protection" />
              <QuickAction icon={Siren} label={t('home.quick.sos')} onClick={openSos} />
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            {nextStep ? (
              <Card>
                <div className="flex items-start gap-3">
                  <IconTile icon={ListChecks} />
                  <div>
                    <h2>{t('home.next.title')}</h2>
                    <p className="mt-1 text-body">
                      {t(`protection.topics.${nextStep.topic}.action`, {
                        platform: PLATFORM_NAMES[nextStep.platform],
                      })}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/protection/checkup?platform=${nextStep.platform}&item=${nextStep.topic}`}
                  className={cn(buttonClasses({ variant: 'secondary' }), 'mt-4')}
                >
                  {t('home.next.action')}
                </Link>
              </Card>
            ) : null}

            {home.data.tip && isTip(home.data.tip.id) ? (
              <Card tone="peach">
                <div className="flex items-start gap-3">
                  <IconTile icon={Lightbulb} />
                  <div>
                    <h2>{t('home.tip.title')}</h2>
                    <p className="mt-1 text-body">{t(`home.tips.${home.data.tip.id}`)}</p>
                  </div>
                </div>
                <Link to="/learn" className={cn(buttonClasses({ variant: 'ghost' }), '-ml-4 mt-3')}>
                  {t('home.learn')}
                </Link>
              </Card>
            ) : null}
          </div>

          <Card>
            <div className="flex items-start gap-3">
              <IconTile icon={Megaphone} tone="lavender" />
              <div>
                <h2>{t('home.featured.title')}</h2>
                <p className="mt-1 text-body text-plum-muted">{t('home.featured.empty')}</p>
              </div>
            </div>
            <Link to="/dimtsachin" className={cn(buttonClasses({ variant: 'secondary' }), 'mt-4')}>
              {t('home.featured.open')}
            </Link>
          </Card>
        </>
      ) : null}
    </div>
  )
}
