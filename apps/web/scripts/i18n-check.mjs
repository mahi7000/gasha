// Fails when am.json and en.json differ (NFR-LOC-01: 100% of strings translated).
// Usage: node scripts/i18n-check.mjs [dir]   (dir defaults to src/i18n)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = resolve(process.argv[2] ?? fileURLToPath(new URL('../src/i18n', import.meta.url)))

function flatten(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object') flatten(value, path, out)
    else out[path] = value
  }
  return out
}

const placeholders = (text) => [...String(text).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort().join(',')

const am = flatten(JSON.parse(readFileSync(resolve(dir, 'am.json'), 'utf8')))
const en = flatten(JSON.parse(readFileSync(resolve(dir, 'en.json'), 'utf8')))

const problems = []
for (const key of Object.keys(am)) {
  if (!(key in en)) problems.push(`missing in en.json: ${key}`)
}
for (const key of Object.keys(en)) {
  if (!(key in am)) problems.push(`missing in am.json: ${key}`)
}
for (const [lang, table] of [['am', am], ['en', en]]) {
  for (const [key, value] of Object.entries(table)) {
    if (typeof value !== 'string' || value.trim() === '') problems.push(`empty or non-string value in ${lang}.json: ${key}`)
  }
}
for (const key of Object.keys(am)) {
  if (key in en && placeholders(am[key]) !== placeholders(en[key])) {
    problems.push(`placeholder mismatch: ${key} (am: {${placeholders(am[key])}} vs en: {${placeholders(en[key])}})`)
  }
}

if (problems.length) {
  console.error(`i18n check failed (${problems.length}):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`i18n check passed: ${Object.keys(am).length} keys in both languages.`)
