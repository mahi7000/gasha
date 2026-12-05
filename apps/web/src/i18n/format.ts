import type { Language } from './index'

const LOCALES: Record<Language, string> = { am: 'am-ET', en: 'en-US' }

/** Digits stay Latin (Inter tabular numerals); only grouping and decimals follow the locale. */
export function formatNumber(value: number, lang: Language, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(LOCALES[lang], options).format(value)
}

/** Ethiopian calendar display is optional and left out of Phase 1. */
export function formatDate(
  value: Date | number,
  lang: Language,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
) {
  return new Intl.DateTimeFormat(LOCALES[lang], options).format(value)
}
