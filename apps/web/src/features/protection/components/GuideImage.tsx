import { useState } from 'react'
import { cn } from '@/utils/cn'

/**
 * A step screenshot. The files are added by hand under public/guides, so most steps
 * have none yet: a missing file hides itself and leaves just the text. Only rendered
 * when its item is open, so the browser asks for it at that moment.
 */
export function GuideImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false)
  const [missing, setMissing] = useState(false)
  if (missing) return null
  return (
    <img
      src={src}
      alt={alt}
      onLoad={() => setLoaded(true)}
      onError={() => setMissing(true)}
      className={cn(
        'mt-2 w-full max-w-xs rounded-btn border border-line',
        // Hidden until it has really loaded, so a broken-image icon never flashes.
        !loaded && 'hidden',
      )}
    />
  )
}
