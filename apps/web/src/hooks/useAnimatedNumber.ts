import { useEffect, useRef, useState } from 'react'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A number that glides to its new value over 600ms (guide 7), starting from 0 the first
 * time and from where it was after that, so a live vote count nudges up instead of
 * restarting. Skipped under prefers-reduced-motion.
 */
export function useAnimatedNumber(target: number, durationMs = 600): number {
  const [reduced] = useState(prefersReducedMotion)
  const [value, setValue] = useState(0)
  const current = useRef(0)

  useEffect(() => {
    if (reduced) return
    const from = current.current
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs)
      current.current = Math.round(from + (target - from) * (1 - (1 - progress) ** 3))
      setValue(current.current)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs, reduced])

  return reduced ? target : value
}
