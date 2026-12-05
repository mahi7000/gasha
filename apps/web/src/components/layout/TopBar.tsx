import { ArrowLeft, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { QuickExitChip } from '@/components/safety/QuickExitChip'
import { Icon } from '@/components/ui/Icon'
import { BRAND_NAME } from '@/config/brand'
import { useRouteHandle } from '@/routes/useRouteHandle'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'

/** Sticky header. Holds the page H1 and, on private screens, the Quick Exit chip. */
export function TopBar() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const handle = useRouteHandle()
  const title = handle.titleKey ? t(`screens.${handle.titleKey}`) : ''

  return (
    <header
      data-app-chrome
      className={cn(
        'sticky top-0 z-30 border-b border-line bg-cream pt-safe',
        // Home has no title, so on desktop (sidebar visible) the bar would be an empty strip.
        handle.hideTitle && 'lg:hidden',
      )}
    >
      <div className="mx-auto flex min-h-14 w-full max-w-[960px] items-center gap-2 px-4">
        {handle.back ? (
          <button
            type="button"
            onClick={() => void navigate(-1)}
            aria-label={t('topbar.back')}
            className="-ml-2 inline-flex size-12 shrink-0 items-center justify-center rounded-full text-plum hover:bg-peach"
          >
            <Icon icon={ArrowLeft} size="button" />
          </button>
        ) : null}
        {handle.hideTitle ? (
          <div className="flex items-center gap-2 lg:hidden">
            <Logo size={32} />
            <span className="font-display text-h2 text-plum">{BRAND_NAME}</span>
          </div>
        ) : (
          <h1 className="min-w-0 flex-1 truncate text-h2">{title}</h1>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {handle.sensitive ? <QuickExitChip /> : null}
          <Link
            to="/settings"
            aria-label={t('topbar.settings')}
            className="inline-flex size-12 items-center justify-center rounded-full text-plum hover:bg-peach lg:hidden"
          >
            <Icon icon={Settings} size="button" />
          </Link>
        </div>
      </div>
    </header>
  )
}
