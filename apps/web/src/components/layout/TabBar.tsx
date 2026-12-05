import { NavLink } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/utils/cn'
import { NAV_ITEMS } from './navItems'

/** Bottom tabs for phones and tablets (guide 6.4). Hidden once the sidebar takes over at lg. */
export function TabBar() {
  const { t } = useTranslation()
  return (
    <nav
      data-app-chrome
      aria-label={t('a11y.mainNavigation')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-safe lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-[960px]">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative flex h-full flex-col items-center justify-center gap-0.5 text-label transition-colors duration-150',
                  isActive ? 'text-magenta-strong' : 'text-plum-muted hover:text-plum',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-5 top-0 h-0.5 rounded-b bg-magenta"
                    />
                  ) : null}
                  <Icon icon={item.icon} size="button" />
                  <span>{t(`nav.${item.labelKey}`)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
