/**
 * Stand-in for the neutral-rewrite service (SRS 5.4). It never adds facts: it only softens
 * tone, and the screen labels the result as a suggestion the person can change or ignore.
 */
const LOADED_WORDS: Array<[RegExp, string]> = [
  [/\b(scumbag|bastard|pervert|monster|animal)\b/gi, 'person'],
  [/\b(criminal|rapist|abuser)\b/gi, 'person who harmed me'],
  [/\b(liar|fraud|crook)\b/gi, 'person who was dishonest'],
]

export function neutralRewrite(text: string): { suggestion: string; changed: boolean } {
  let out = text
  for (const [pattern, replacement] of LOADED_WORDS) out = out.replace(pattern, replacement)
  out = out
    .replace(/!{2,}/g, '.')
    .replace(/!/g, '.')
    .replace(/\?{2,}/g, '?')
    .replace(/\.{4,}/g, '...')
    // SHOUTING words become normal case.
    .replace(/\b[A-Z]{4,}\b/g, (word) => word.charAt(0) + word.slice(1).toLowerCase())
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
  return { suggestion: out, changed: out !== text.trim() }
}
