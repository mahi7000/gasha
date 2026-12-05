import { Outlet } from 'react-router'
import { useQuickExitTriggers } from '@/hooks/useQuickExit'

/**
 * Wraps screens that show private content. The chip itself is drawn by the
 * top bar (from route.handle.sensitive); this adds the keyboard and shake triggers.
 */
export function SensitiveLayout() {
  useQuickExitTriggers()
  return <Outlet />
}
