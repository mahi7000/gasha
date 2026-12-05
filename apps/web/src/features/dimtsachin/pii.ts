import type { PiiKind } from './constants'
import type { PiiSpan } from './schemas'

/**
 * Stand-in for the redaction service (SRS 5.4: regex for phones, emails, IDs and handles,
 * plus name recognition). It finds likely personal details and only SUGGESTS: the person
 * decides about every one. It will miss things, so the screen always tells her to read
 * the text herself too.
 */
interface Rule {
  kind: PiiKind
  pattern: RegExp
  /** Which capture group is the detail, when the pattern also matches words around it. */
  group?: number
}

const RULES: Rule[] = [
  { kind: 'email', pattern: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  { kind: 'phone', pattern: /(?:\+?251|0)[\s-]?[79]\d(?:[\s-]?\d){7}/g },
  { kind: 'handle', pattern: /(?<![\w.])@[A-Za-z0-9_.]{3,}/g },
  { kind: 'id', pattern: /(?<![\w+])\d{8,}(?!\w)/g },
  // "Mr Abebe Kebede", "Ato Abebe", "ወይዘሮ ሰላም"
  {
    kind: 'name',
    pattern:
      /\b(?:Mr|Mrs|Ms|Dr|Ato|Weizero|Weyzero|Mr\.|Mrs\.|Ms\.|Dr\.)\s+([A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})?)/g,
    group: 1,
  },
  {
    kind: 'name',
    pattern: /(?:አቶ|ወይዘሮ|ወይዘሪት|ዶ\/ር)\s+([\u1200-\u137F]{2,}(?:\s[\u1200-\u137F]{2,})?)/gu,
    group: 1,
  },
  // Two capitalised words in a row inside a sentence read like a full name.
  { kind: 'name', pattern: /(?<=[a-z,;] )([A-Z][a-z]{2,}\s[A-Z][a-z]{2,})\b/g, group: 1 },
  {
    kind: 'workplace',
    pattern:
      /\b(?:works?|worked|working|employed)\s+(?:at|for|by)\s+([A-Z][\w&'-]*(?:\s[A-Z][\w&'-]*){0,3})/g,
    group: 1,
  },
  {
    kind: 'address',
    pattern:
      /\b(?:near|behind|opposite|in front of|next to)\s+([A-Z][\w'-]*(?:\s[A-Z][\w'-]*){0,3})/g,
    group: 1,
  },
]

export function detectPii(text: string): PiiSpan[] {
  const found: Array<Omit<PiiSpan, 'id'>> = []
  for (const rule of RULES) {
    for (const match of text.matchAll(new RegExp(rule.pattern.source, rule.pattern.flags))) {
      const index = match.index ?? 0
      const value = rule.group ? match[rule.group] : match[0]
      if (!value) continue
      const offset = rule.group ? match[0].indexOf(value) : 0
      found.push({ kind: rule.kind, start: index + offset, end: index + offset + value.length })
    }
  }
  // Earliest first; when two overlap, keep the first (and the longer one on a tie).
  found.sort((a, b) => a.start - b.start || b.end - a.end)
  const spans: PiiSpan[] = []
  for (const item of found) {
    const last = spans.at(-1)
    if (last && item.start < last.end) continue
    spans.push({ ...item, id: `${item.kind}-${item.start}` })
  }
  return spans
}
