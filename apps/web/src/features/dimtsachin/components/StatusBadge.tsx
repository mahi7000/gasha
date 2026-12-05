import {
  Clock,
  CircleCheck,
  CircleX,
  FilePen,
  Lock,
  Send,
  TriangleAlert,
  Undo2,
  BadgeCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/Badge'
import type { BadgeTone } from '@/components/ui/Badge'
import type { CampaignStatus } from '../constants'

const STATUS_LOOK: Record<CampaignStatus, { tone: BadgeTone; icon: LucideIcon }> = {
  draft: { tone: 'neutral', icon: FilePen },
  pending_review: { tone: 'stale', icon: Clock },
  needs_changes: { tone: 'medium', icon: TriangleAlert },
  rejected: { tone: 'high', icon: CircleX },
  active: { tone: 'verified', icon: BadgeCheck },
  escalated: { tone: 'low', icon: Send },
  responded: { tone: 'success', icon: CircleCheck },
  resolved: { tone: 'success', icon: CircleCheck },
  closed: { tone: 'neutral', icon: Lock },
  withdrawn: { tone: 'neutral', icon: Undo2 },
  hidden: { tone: 'neutral', icon: Lock },
}

/** The campaign's state, always as icon plus words (SRS 7.2). */
export function StatusBadge({ status }: { status: CampaignStatus }) {
  const { t } = useTranslation()
  const look = STATUS_LOOK[status]
  return (
    <Badge tone={look.tone} icon={look.icon}>
      {t(`dimtsachin.status.${status}`)}
    </Badge>
  )
}
