import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import { LockScreen } from '@/components/safety/LockScreen'
import { OfflineBanner } from '@/components/ui/OfflineBanner'
import { ToastViewport } from '@/components/ui/Toast'
import { useAppLockController } from '@/hooks/useAppLockController'
import { boot } from '@/lib/boot'
import { useAppLockStore } from '@/store/appLock'
import { useSessionStore } from '@/store/session'
import { BootSplash } from './BootSplash'
import { PwaUpdateBanner } from './PwaUpdateBanner'

/** Wraps every screen: loads the session, shows banners and toasts, and covers the app when locked. */
export function RootLayout() {
  const { t } = useTranslation()
  const status = useSessionStore((state) => state.status)
  const lockReady = useAppLockStore((state) => state.ready)
  const locked = useAppLockStore((state) => state.locked)
  useAppLockController()

  useEffect(() => {
    void boot()
  }, [])

  if (status === 'loading' || !lockReady) return <BootSplash />

  const lockActive = status === 'authenticated' && locked
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-btn focus:bg-plum focus:px-4 focus:py-2 focus:text-cream"
      >
        {t('a11y.skipToContent')}
      </a>
      <OfflineBanner />
      <PwaUpdateBanner />
      {/* `inert` keeps keyboards and screen readers out of the app while the lock screen is up. */}
      <div inert={lockActive}>
        <Outlet />
      </div>
      {lockActive ? <LockScreen /> : null}
      <ToastViewport />
    </>
  )
}
