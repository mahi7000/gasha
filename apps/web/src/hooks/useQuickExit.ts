import { useEffect } from 'react'
import { queryClient } from '@/lib/queryClient'
import { usePrefsStore } from '@/store/prefs'
import { useSensitiveStore } from '@/store/sensitive'

/**
 * Quick Exit (FR-SAFE-01): wipe what is held in memory, then replace the
 * current history entry with the neutral page so Back does not return here.
 * It cannot erase the browser's full history; the privacy notice says so.
 */
export function quickExit(): void {
  useSensitiveStore.getState().wipe()
  queryClient.clear()
  window.history.replaceState(null, '', '/neutral')
  window.location.replace('/neutral')
}

/** Extra ways to trigger Quick Exit on sensitive screens. The visible chip is the main control. */
export function useQuickExitTriggers(): void {
  const shakeToExit = usePrefsStore((state) => state.shakeToExit)

  // Press Escape twice quickly. (Once would also fire when closing a sheet.)
  useEffect(() => {
    let last = 0
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
      const now = Date.now()
      if (now - last < 600) quickExit()
      last = now
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Optional shake gesture. A bonus only; off unless the user opts in.
  useEffect(() => {
    if (!shakeToExit || typeof DeviceMotionEvent === 'undefined') return
    let hits = 0
    let windowStart = 0
    const onMotion = (event: DeviceMotionEvent) => {
      const a = event.accelerationIncludingGravity
      if (!a) return
      const force = Math.abs(a.x ?? 0) + Math.abs(a.y ?? 0) + Math.abs(a.z ?? 0)
      const now = Date.now()
      if (force > 45) {
        if (now - windowStart > 1000) {
          windowStart = now
          hits = 0
        }
        if (++hits >= 4) quickExit()
      }
    }
    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [shakeToExit])
}

/** iOS asks for motion permission, and only from a user gesture (call this from a button). */
export async function requestMotionPermission(): Promise<boolean> {
  const ctor = DeviceMotionEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>
  }
  if (typeof ctor.requestPermission !== 'function') return true
  return (await ctor.requestPermission()) === 'granted'
}
