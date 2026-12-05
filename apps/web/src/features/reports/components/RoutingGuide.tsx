import { Landmark, Scale, HeartHandshake, Flag, Shield } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { IconTile } from '@/components/ui/IconTile'
import { Skeleton } from '@/components/ui/Skeleton'
import { useRouting } from '../hooks'
import { cn } from '@/utils/cn'

/** Each kind of help, with the icon, and where in GASHA to find real contacts for it. */
const CHANNELS = {
  platform: { icon: Flag, to: '/protection/impersonation' },
  police_cyber: { icon: Shield, to: '/support?need=police' },
  legal_aid: { icon: Scale, to: '/support?need=legal' },
  psychosocial: { icon: HeartHandshake, to: '/support?need=counselling' },
  regulator: { icon: Landmark, to: '/support' },
} as const satisfies Record<string, { icon: LucideIcon; to: string }>

type ChannelId = keyof typeof CHANNELS
const isChannel = (code: string): code is ChannelId => code in CHANNELS

/** "Where to report" for one kind of incident: each channel with what to do, step by step (FR-REP-10). */
export function RoutingGuide({ incidentType }: { incidentType: string }) {
  const { t } = useTranslation()
  const routing = useRouting(incidentType)

  if (routing.isPending) return <Skeleton className="h-40 w-full rounded-card" />
  if (routing.isError) return <ErrorState onRetry={() => void routing.refetch()} />

  return (
    <ul className="flex flex-col gap-3">
      {routing.data.channels.filter(isChannel).map((channel) => (
        <li key={channel}>
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <IconTile icon={CHANNELS[channel].icon} />
              <h3 className="text-h2 font-semibold">{t(`routing.channels.${channel}.title`)}</h3>
            </div>
            <ol className="flex list-decimal flex-col gap-1 ps-5 text-body">
              {(['one', 'two', 'three'] as const).map((step) => (
                <li key={step}>{t(`routing.channels.${channel}.steps.${step}`)}</li>
              ))}
            </ol>
            <Link
              to={CHANNELS[channel].to}
              className={cn(buttonClasses({ variant: 'secondary' }), 'self-start')}
            >
              {t('routing.find')}
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  )
}
