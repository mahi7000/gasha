/**
 * Ethiopian mobile numbers: +251 followed by 9 digits starting with 9
 * (Ethio telecom) or 7 (Safaricom Ethiopia). Accepts 09..., 9..., 251..., +251...
 * Returns the normalised "+2519XXXXXXXX" form, or null when it is not valid.
 */
export function normalizeEthiopianPhone(input: string): string | null {
  const compact = input.replace(/[\s()-]/g, '')
  const match = /^(?:\+?251|0)?([79]\d{8})$/.exec(compact)
  return match ? `+251${match[1]}` : null
}

/** "+251912345678" -> "+251 91 234 5678" for display. */
export function formatEthiopianPhone(normalized: string): string {
  const m = /^\+251(\d{2})(\d{3})(\d{4})$/.exec(normalized)
  return m ? `+251 ${m[1]} ${m[2]} ${m[3]}` : normalized
}
