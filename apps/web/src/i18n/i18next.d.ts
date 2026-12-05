import 'i18next'
import type am from './am.json'

// Typed keys: Amharic is the source of truth, so t('...') is checked against am.json.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: typeof am }
  }
}
