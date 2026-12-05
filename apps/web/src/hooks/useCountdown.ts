import { useSyncExternalStore } from 'react'

const subscribe = (onTick: () => void) => {
  const id = window.setInterval(onTick, 1000)
  return () => window.clearInterval(id)
}

/** Whole seconds left until `target` (a timestamp in ms), ticking once a second. */
export function useCountdown(target: number): number {
  return useSyncExternalStore(
    subscribe,
    () => Math.max(0, Math.ceil((target - Date.now()) / 1000)),
    () => 0,
  )
}
