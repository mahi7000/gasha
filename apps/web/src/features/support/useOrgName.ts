import { useTranslation } from 'react-i18next'
import { isLanguage } from '@/i18n'
import type { Organisation } from './schemas'

/** Names in the language of the app, with the other language as the small second line. */
export function useOrgName() {
  const { i18n } = useTranslation()
  const language = isLanguage(i18n.language) ? i18n.language : 'am'
  return {
    language,
    primary: (org: Organisation) => org.name[language],
    secondary: (org: Organisation) => org.name[language === 'am' ? 'en' : 'am'],
  }
}
