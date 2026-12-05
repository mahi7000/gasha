import { FileText, House, LifeBuoy, Megaphone, ScanSearch } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type am from '@/i18n/am.json'

export interface NavItem {
  to: string
  labelKey: keyof typeof am.nav
  icon: LucideIcon
  end?: boolean
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', labelKey: 'home', icon: House, end: true },
  { to: '/ai-check', labelKey: 'aiCheck', icon: ScanSearch },
  { to: '/reports', labelKey: 'report', icon: FileText },
  { to: '/dimtsachin', labelKey: 'dimtsachin', icon: Megaphone },
  { to: '/support', labelKey: 'support', icon: LifeBuoy },
]
