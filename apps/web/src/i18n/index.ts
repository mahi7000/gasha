import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import am from './am.json'
import en from './en.json'

export const SUPPORTED_LANGUAGES = ['am', 'en'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

/** Each language is named in its own script (plan 1.12.1). Never translated. */
export const LANGUAGE_NATIVE_NAMES: Record<Language, string> = {
  am: 'አማርኛ',
  en: 'English',
}

/** Only the language choice is stored here, never anything sensitive. */
export const LANGUAGE_STORAGE_KEY = 'gasha.lang'

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
}

function readStoredLanguage(): Language | null {
  try {
    const value = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return isLanguage(value) ? value : null
  } catch {
    return null
  }
}

/** True once the user has explicitly picked a language (drives the first-run guard). */
export function hasChosenLanguage(): boolean {
  return readStoredLanguage() !== null
}

function applyDocumentLanguage(lng: string) {
  document.documentElement.lang = lng
  document.documentElement.dir = 'ltr' // Amharic and English are both left-to-right
}

/**
 * Amharic is the source of truth and the first-launch default. Detection
 * reads only our own stored choice, so a phone set to English still opens in
 * Amharic with the language chooser on top (guide principle 5). The chosen
 * language is saved by setLanguage(), not by the detector, so that
 * "not chosen yet" stays distinguishable from "chose Amharic".
 */
void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { am: { translation: am }, en: { translation: en } },
    fallbackLng: 'am',
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: [],
    },
    interpolation: { escapeValue: false }, // React already escapes
    initAsync: false,
  })

applyDocumentLanguage(i18n.language)
i18n.on('languageChanged', applyDocumentLanguage)

export async function setLanguage(lng: Language): Promise<void> {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lng)
  } catch {
    // Storage can be blocked (private mode); the in-memory language still switches.
  }
  await i18n.changeLanguage(lng)
}

export { i18n }
export default i18n
