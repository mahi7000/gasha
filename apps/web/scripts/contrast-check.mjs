// WCAG contrast checker for every colour pairing the UI uses (guide 2.1, 10).
// Usage: pnpm contrast:check   (exits 1 if a required pair fails)

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const L = { cream: '#FFFAF7', surface: '#FFFFFF', plum: '#3A1636', muted: '#6B5A66', line: '#EADFE3',
  magenta: '#EF3888', strong: '#C41E6E', soft: '#FBE3EE', peach: '#FFF1E8', lavSoft: '#EEE9F7',
  amber: '#F2B134', danger: '#D93B4A', dangerText: '#B3202F', success: '#2E9E6B', info: '#5B7FE0' }
const D = { cream: '#1E0E1B', surface: '#2A1527', plum: '#FFFAF7', muted: '#C9B8C2', line: '#3F2A3C',
  magenta: '#F25A9B', strong: '#F25A9B', dangerText: '#FF8A95', danger: '#D93B4A', soft: '#42193A', peach: '#33192F', lavSoft: '#2F2342' }
const WHITE = '#FFFFFF'

// [label, foreground, background, minimum, expectedToFail?]
const pairs = [
  ['light  body text        plum on cream', L.plum, L.cream, 4.5],
  ['light  body text        plum on surface', L.plum, L.surface, 4.5],
  ['light  secondary text   muted on cream', L.muted, L.cream, 4.5],
  ['light  secondary text   muted on surface', L.muted, L.surface, 4.5],
  ['light  secondary text   muted on peach', L.muted, L.peach, 4.5],
  ['light  link / label     magenta-strong on cream', L.strong, L.cream, 4.5],
  ['light  link / label     magenta-strong on surface', L.strong, L.surface, 4.5],
  ['light  selected chip    magenta-strong on magenta-soft', L.strong, L.soft, 4.5],
  ['light  primary button   white on action (#C41E6E)', WHITE, L.strong, 4.5],
  ['light  medium severity  plum on amber', L.plum, L.amber, 4.5],
  ['light  support area     plum on lavender-soft', L.plum, L.lavSoft, 4.5],
  ['light  focus ring        magenta on cream (UI 3:1)', L.magenta, L.cream, 3],
  ['light  danger icon       danger on surface (UI 3:1)', L.danger, L.surface, 3],
  ['light  success icon      success on surface (UI 3:1)', L.success, L.surface, 3],
  ['light  info icon         info on surface (UI 3:1)', L.info, L.surface, 3],
  ['light  error text        danger-text on cream', L.dangerText, L.cream, 4.5],
  ['light  error text        danger-text on surface', L.dangerText, L.surface, 4.5],
  ['light  NOT USED: small error text in plain danger', L.danger, L.cream, 4.5, true],
  ['light  large text on gradient  white on magenta (3:1)', WHITE, L.magenta, 3],
  ['light  NOT USED: small white text on bright magenta', WHITE, L.magenta, 4.5, true],
  ['light  NOT USED: small white text on amber', WHITE, L.amber, 4.5, true],
  ['dark   body text        plum(cream) on bg', D.plum, D.cream, 4.5],
  ['dark   body text        on surface', D.plum, D.surface, 4.5],
  ['dark   secondary text   muted on bg', D.muted, D.cream, 4.5],
  ['dark   secondary text   muted on surface', D.muted, D.surface, 4.5],
  ['dark   secondary text   muted on peach', D.muted, D.peach, 4.5],
  ['dark   link / label     magenta on bg', D.strong, D.cream, 4.5],
  ['dark   link / label     magenta on surface', D.strong, D.surface, 4.5],
  ['dark   selected chip    magenta on magenta-soft', D.strong, D.soft, 4.5],
  ['dark   primary button   white on action (#C41E6E)', WHITE, L.strong, 4.5],
  ['dark   support area     text on lavender-soft', D.plum, D.lavSoft, 4.5],
  ['dark   error text        danger-text on bg', D.dangerText, D.cream, 4.5],
  ['dark   error text        danger-text on surface', D.dangerText, D.surface, 4.5],
  ['dark   danger icon       danger on surface (UI 3:1)', D.danger, D.surface, 3],
  ['dark   focus ring        magenta on bg (UI 3:1)', D.magenta, D.cream, 3],
]

let failed = 0
for (const [label, fg, bg, min, expectFail] of pairs) {
  const r = ratio(fg, bg)
  const ok = r >= min
  const status = expectFail ? (ok ? 'UNEXPECTED PASS' : 'fails (as documented)') : ok ? 'pass' : 'FAIL'
  if (!expectFail && !ok) failed++
  console.log(`${status.padEnd(22)} ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${label}`)
}
console.log(failed ? `\n${failed} required pair(s) below minimum.` : '\nAll required pairs pass.')
process.exit(failed ? 1 : 0)
