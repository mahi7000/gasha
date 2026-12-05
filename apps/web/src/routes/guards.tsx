import { Navigate, Outlet } from 'react-router'
import { hasChosenLanguage } from '@/i18n'
import { usePrefsStore } from '@/store/prefs'
import { useSessionStore } from '@/store/session'
import { resolveEntry } from './entry'

/** Everything inside needs a signed-in user. */
export function RequireAuth() {
  const status = useSessionStore((state) => state.status)
  const onboardingDone = usePrefsStore((state) => state.onboardingDone)
  const target = resolveEntry({ languageChosen: hasChosenLanguage(), onboardingDone, status })
  return target ? <Navigate to={target} replace /> : <Outlet />
}

/** Sign-in screens: a signed-in user is sent to Home instead. */
export function PublicOnly() {
  const status = useSessionStore((state) => state.status)
  return status === 'authenticated' ? <Navigate to="/" replace /> : <Outlet />
}
