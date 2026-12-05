import { NavLink } from 'react-router'
import { Bell, Settings, Siren } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { BRAND_NAME } from '@/config/brand'
import { useUnreadCount } from '@/features/notifications/hooks'
import { useSosStore } from '@/store/sos'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navItems'

const linkClass = (isActive: boolean) =>
  cn(
    'flex min-h-12 items-center gap-3 rounded-btn px-4 text-button transition-colors duration-150',
    isActive ? 'bg-magenta-soft text-magenta-strong' : 'text-plum hover:bg-peach',
  )

/** Desktop navigation (lg and up). Same destinations as the tab bar, plus SOS and Settings. */
export function Sidebar() {
  const { t } = useTranslation()
  const openSos = useSosStore((state) => state.openSos)
  const unread = useUnreadCount().data ?? 0
  return (
    <aside
      data-app-chrome
      className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-6 border-r border-line bg-surface px-4 py-6 lg:flex"
    >
      <div className="flex items-center gap-3 px-2">
        <Logo size={40} />
        <span className="font-display text-h2 text-plum">{BRAND_NAME}</span>
      </div>
      <nav aria-label={t('a11y.mainNavigation')} className="flex-1">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => linkClass(isActive)}
              >
                <Icon icon={item.icon} size="button" />
                {t(`nav.${item.labelKey}`)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-col gap-1">
        <button
          type="button"
          onClick={openSos}
          className="flex min-h-12 items-center gap-3 rounded-btn bg-action px-4 text-button text-white transition hover:brightness-[0.94]"
        >
          <Icon icon={Siren} size="button" />
          {t('nav.sos')}
        </button>
        <NavLink to="/notifications" className={({ isActive }) => linkClass(isActive)}>
          <Icon icon={Bell} size="button" />
          {t('screens.notifications')}
          {unread > 0 ? (
            <span className="tabular ms-auto rounded-full bg-action px-2 text-small text-white">
              {unread}
            </span>
          ) : null}
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => linkClass(isActive)}>
          <Icon icon={Settings} size="button" />
          {t('screens.settings')}
        </NavLink>
      </div>
    </aside>
  )
}
