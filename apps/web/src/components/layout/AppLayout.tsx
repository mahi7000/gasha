import { useEffect } from 'react'
import { Siren } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { SosSheet } from '@/components/safety/SosSheet'
import { Icon } from '@/components/ui/Icon'
import { BRAND_NAME } from '@/config/brand'
import { useQueuedReportFlush } from '@/features/reports/hooks'
import { useRouteHandle } from '@/routes/useRouteHandle'
import { useSosStore } from '@/store/sos'
import { Sidebar } from './Sidebar'
import { TabBar } from './TabBar'
import { TopBar } from './TopBar'

/**
 * Signed-in shell. Phones and tablets get a bottom tab bar; from 1024px a
 * left sidebar replaces it. Content is capped at 960px so lines stay readable.
 */
export function AppLayout() {
  const { t } = useTranslation()
  const handle = useRouteHandle()
  const openSos = useSosStore((state) => state.openSos)
  useQueuedReportFlush()
  const title = handle.titleKey ? t(`screens.${handle.titleKey}`) : ''

  useEffect(() => {
    document.title = title ? `${title} · ${BRAND_NAME}` : BRAND_NAME
  }, [title])

  return (
    <div data-app-shell className="min-h-dvh lg:pl-64">
      <Sidebar />
      <TopBar />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[960px] px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-5 outline-none lg:pb-12"
      >
        <Outlet />
      </main>
      <TabBar />
      <button
        data-app-chrome
        type="button"
        onClick={openSos}
        aria-label={t('nav.sos')}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-action text-white shadow-lg transition hover:brightness-[0.94] motion-safe:active:scale-95 lg:hidden"
      >
        <Icon icon={Siren} size="button" />
      </button>
      <SosSheet />
    </div>
  )
}
