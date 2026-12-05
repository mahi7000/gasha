import type { PiiKind } from './constants'
import type { PiiSpan } from './schemas'

/** What the person decided about one suggestion. Nothing is applied until she decides. */
export type SpanDecision =
  { action: 'accepted' } | { action: 'edited'; replacement: string } | { action: 'dismissed' }

export type Decisions = Record<string, SpanDecision>

/**
 * Builds the public text: each detail the person accepted becomes the placeholder, each one
 * she edited becomes her own words, and anything dismissed or undecided stays as written.
 * `placeholder` gives the default words for a kind, such as "[name removed]".
 */
export function applyDecisions(
  source: string,
  spans: readonly PiiSpan[],
  decisions: Decisions,
  placeholder: (kind: PiiKind) => string,
): string {
  let out = ''
  let cursor = 0
  for (const span of [...spans].sort((a, b) => a.start - b.start)) {
    const decision = decisions[span.id]
    out += source.slice(cursor, span.start)
    if (decision?.action === 'accepted') out += placeholder(span.kind)
    else if (decision?.action === 'edited') out += decision.replacement
    else out += source.slice(span.start, span.end)
    cursor = span.end
  }
  return out + source.slice(cursor)
}

/** True once every suggestion has an answer. */
export const allDecided = (spans: readonly PiiSpan[], decisions: Decisions): boolean =>
  spans.every((span) => decisions[span.id] !== undefined)

/**
 * What is kept about the review (SRS: redaction_log_json): the KIND of each detail and what
 * was decided, never the detail itself, so the log cannot leak what was removed.
 */
export function buildRedactionLog(
  field: 'title' | 'body',
  spans: readonly PiiSpan[],
  decisions: Decisions,
): Array<{ field: 'title' | 'body'; kind: PiiKind; action: SpanDecision['action'] }> {
  return spans.flatMap((span) => {
    const decision = decisions[span.id]
    return decision ? [{ field, kind: span.kind, action: decision.action }] : []
  })
}
