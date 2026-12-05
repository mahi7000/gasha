import {
  Archive,
  HeartHandshake,
  KeyRound,
  LifeBuoy,
  Lock,
  Scale,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { CategoryId } from './catalog'

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  accountSecurity: KeyRound,
  privacy: Lock,
  recognisingAbuse: ShieldAlert,
  scams: TriangleAlert,
  evidence: Archive,
  rights: Scale,
  gettingHelp: LifeBuoy,
  supportingFriend: HeartHandshake,
}
