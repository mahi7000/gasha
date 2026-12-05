import type { ReactNode } from 'react'
import type { ClassifyResult } from '../schemas'

/**
 * Shows the analysed message with the concerning phrases marked. The marks are real
 * React elements built from character positions, never HTML strings, so nothing a
 * stranger wrote can run as code (plan 2.3.6). The underline keeps the mark visible
 * without relying on colour.
 */
export function HighlightedText({
  text,
  highlights,
}: {
  text: string
  highlights: ClassifyResult['highlights']
}) {
  const parts: ReactNode[] = []
  let cursor = 0
  const valid = highlights
    .filter((item) => item.start >= 0 && item.end > item.start && item.end <= text.length)
    .sort((a, b) => a.start - b.start)
  for (const item of valid) {
    if (item.start < cursor) continue
    if (item.start > cursor) parts.push(text.slice(cursor, item.start))
    parts.push(
      <mark
        key={`${item.start}-${item.end}`}
        className="rounded-sm bg-magenta-soft px-0.5 text-plum underline decoration-magenta decoration-2 underline-offset-4"
      >
        {text.slice(item.start, item.end)}
      </mark>,
    )
    cursor = item.end
  }
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <p className="whitespace-pre-wrap break-words text-body">{parts}</p>
}
