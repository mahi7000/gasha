import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES, setLanguage } from '@/i18n'
import type { Language } from '@/i18n'

/** Each language is written in its own script so anyone can find theirs. */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  return (
    <div role="group" aria-label={t('a11y.languageSwitcher')} className="flex gap-2">
      {SUPPORTED_LANGUAGES.map((lang: Language) => (
        <Chip
          key={lang}
          selected={i18n.language === lang}
          onClick={() => void setLanguage(lang)}
          lang={lang}
        >
          {LANGUAGE_NATIVE_NAMES[lang]}
        </Chip>
      ))}
    </div>
  )
}
