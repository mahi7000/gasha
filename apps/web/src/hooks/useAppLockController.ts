import { useEffect } from 'react'
import { useAppLockStore } from '@/store/appLock'
import { usePrefsStore } from '@/store/prefs'

/**
 * Locks the app after a period of inactivity and whenever the page is hidden
 * (FR-AUTH-05). Mount once in the root layout.
 */
export function useAppLockController(): void {
  const enabled = useAppLockStore((state) => state.enabled)
  const idleTimeoutMs = usePrefsStore((state) => state.idleTimeoutMs)

  useEffect(() => {
    if (!enabled) return
    const lock = () => useAppLockStore.getState().lock()
    let timer = window.setTimeout(lock, idleTimeoutMs)
    const reset = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(lock, idleTimeoutMs)
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') lock()
    }
    const events = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const
    events.forEach((name) => window.addEventListener(name, reset, { passive: true }))
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      events.forEach((name) => window.removeEventListener(name, reset))
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [enabled, idleTimeoutMs])
}
