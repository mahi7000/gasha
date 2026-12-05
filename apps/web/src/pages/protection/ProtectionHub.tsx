import { ChevronRight, KeyRound, Link as LinkIcon, ShieldCheck, UserX } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ScoreRing } from '@/components/safety/ScoreRing'
import { buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { IconTile } from '@/components/ui/IconTile'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton } from '@/components/ui/Skeleton'
import { PLATFORM_NAMES, parseItemId } from '@/features/protection/catalog'
import { useCheckup } from '@/features/protection/hooks'
import { cn } from '@/utils/cn'
import type am from '@/i18n/am.json'

interface Tool {
  to: string
  icon: LucideIcon
  title: keyof typeof am.screens
  description: keyof typeof am.protection.tools
}

const TOOLS: readonly Tool[] = [
  { to: '/protection/checkup', icon: ShieldCheck, title: 'checkup', description: 'checkup' },
  { to: '/protection/link-check', icon: LinkIcon, title: 'linkCheck', description: 'linkCheck' },
  {
    to: '/protection/impersonation',
    icon: UserX,
    title: 'impersonation',
    description: 'impersonation',
  },
  { to: '/protection/password', icon: KeyRound, title: 'passwordHelper', description: 'password' },
]

/** Entry point for everything that protects accounts: the checkup, link checker and guides. */
export default function ProtectionHub() {
  const { t } = useTranslation()
  const checkup = useCheckup()
  const next = checkup.data?.nextItemId ? parseItemId(checkup.data.nextItemId) : null

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      {checkup.isPending ? <Skeleton className="h-44 w-full rounded-card" /> : null}
      {checkup.isError ? <ErrorState onRetry={() => void checkup.refetch()} /> : null}
      {checkup.data ? (
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-5">
            <ScoreRing value={checkup.data.score} size="sm" />
            <div className="min-w-0 flex-1">
              <h2>{t('home.score.title')}</h2>
              <p className="mt-1 text-small text-plum-muted">
                {t('protection.progress', {
                  done: checkup.data.done.length,
                  total: checkup.data.total,
                })}
              </p>
              <ProgressBar
                value={checkup.data.done.length}
                max={checkup.data.total}
                label={t('home.score.title')}
                className="mt-3"
              />
            </div>
          </div>
          {next ? (
            <div className="border-t border-line pt-4">
              <p className="text-label text-plum-muted">{t('home.next.title')}</p>
              <p className="mt-1 text-body">
                {t(`protection.topics.${next.topic}.action`, {
                  platform: PLATFORM_NAMES[next.platform],
                })}
              </p>
              <Link
                to={`/protection/checkup?platform=${next.platform}&item=${next.topic}`}
                className={cn(buttonClasses({ variant: 'secondary' }), 'mt-3')}
              >
                {t('home.next.action')}
              </Link>
            </div>
          ) : null}
        </Card>
      ) : null}

      <ul className="flex flex-col gap-3">
        {TOOLS.map((tool) => (
          <li key={tool.to}>
            <Link
              to={tool.to}
              className="flex items-start gap-3 rounded-card border border-line bg-surface p-5 transition-colors duration-150 hover:bg-peach"
            >
              <IconTile icon={tool.icon} />
              <span className="min-w-0 flex-1">
                <span className="block text-h2 font-semibold">{t(`screens.${tool.title}`)}</span>
                <span className="mt-1 block text-small text-plum-muted">
                  {t(`protection.tools.${tool.description}`)}
                </span>
              </span>
              <Icon icon={ChevronRight} size="inline" className="mt-2 text-plum-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
