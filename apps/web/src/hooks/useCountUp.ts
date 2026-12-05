import { useEffect, useState } from 'react'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Counts from 0 to `target` over 600ms; skipped when the user prefers reduced motion (guide 7). */
export function useCountUp(target: number, durationMs = 600): number {
  const [reduced] = useState(prefersReducedMotion)
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (reduced) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      setValue(Math.round(target * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs, reduced])
  return reduced ? target : value
}
