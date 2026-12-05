import { useState } from 'react'
import {
  Bell,
  ChevronRight,
  Download,
  EyeOff,
  Lock,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Icon } from '@/components/ui/Icon'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { authApi } from '@/features/auth/api'
import type { TipFrequency } from '@/features/home/api'
import { isLanguage, LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES, setLanguage } from '@/i18n'
import { signOut } from '@/lib/auth'
import { THEME_PREFERENCES } from '@/lib/theme'
import type { ThemePreference } from '@/lib/theme'
import { usePrefsStore } from '@/store/prefs'
import { useSessionStore } from '@/store/session'
import type am from '@/i18n/am.json'

interface RowDef {
  to: string
  icon: LucideIcon
  key: keyof typeof am.settings.rows
  title: keyof typeof am.screens
}

const ROWS: readonly RowDef[] = [
  { to: '/settings/security', icon: Lock, key: 'security', title: 'security' },
  { to: '/settings/privacy', icon: ShieldCheck, key: 'privacy', title: 'privacy' },
  {
    to: '/settings/trusted-contacts',
    icon: Users,
    key: 'trustedContacts',
    title: 'trustedContacts',
  },
  { to: '/settings/data', icon: Download, key: 'data', title: 'data' },
]

const TIP_FREQUENCIES = ['daily', 'weekly', 'off'] as const
const isTipFrequency = (value: string): value is TipFrequency =>
  (TIP_FREQUENCIES as readonly string[]).includes(value)

const isTheme = (value: string): value is ThemePreference =>
  (THEME_PREFERENCES as readonly string[]).includes(value)

const rowClass =
  'flex min-h-14 w-full items-center gap-3 px-5 py-3 text-start transition-colors duration-150 hover:bg-peach'

/** Language, appearance and the way into every other settings page. */
export default function Settings() {
  const { t, i18n } = useTranslation()
  const theme = usePrefsStore((state) => state.theme)
  const setTheme = usePrefsStore((state) => state.setTheme)
  const tipFrequency = usePrefsStore((state) => state.tipFrequency)
  const setTipFrequency = usePrefsStore((state) => state.setTipFrequency)
  const setUser = useSessionStore((state) => state.setUser)
  const [confirmingSignOut, setConfirmingSignOut] = useState(false)

  const changeLanguage = (value: string) => {
    if (!isLanguage(value)) return
    void setLanguage(value)
    // Keep the saved profile in step. The screen already switched, so a failure here is not shown.
    authApi
      .updateProfile({ language: value })
      .then(setUser)
      .catch(() => undefined)
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <section aria-labelledby="settings-language">
        <Card>
          <h2 id="settings-language" className="sr-only">
            {t('settings.language.title')}
          </h2>
          <RadioGroup
            legend={t('settings.language.title')}
            name="language"
            value={isLanguage(i18n.language) ? i18n.language : 'am'}
            onChange={changeLanguage}
            options={SUPPORTED_LANGUAGES.map((lang) => ({
              value: lang,
              label: LANGUAGE_NATIVE_NAMES[lang],
            }))}
          />
        </Card>
      </section>

      <section aria-labelledby="settings-appearance">
        <Card>
          <h2 id="settings-appearance" className="sr-only">
            {t('settings.appearance.title')}
          </h2>
          <RadioGroup
            legend={t('settings.appearance.title')}
            name="theme"
            value={theme}
            onChange={(value) => isTheme(value) && setTheme(value)}
            options={THEME_PREFERENCES.map((option) => ({
              value: option,
              label: t(`settings.appearance.${option}`),
            }))}
          />
        </Card>
      </section>

      <section aria-labelledby="settings-tips">
        <Card>
          <h2 id="settings-tips" className="sr-only">
            {t('settings.tips.title')}
          </h2>
          <RadioGroup
            legend={t('settings.tips.title')}
            name="tip-frequency"
            value={tipFrequency}
            onChange={(value) => isTipFrequency(value) && setTipFrequency(value)}
            options={TIP_FREQUENCIES.map((option) => ({
              value: option,
              label: t(`settings.tips.${option}`),
            }))}
          />
        </Card>
      </section>

      <section aria-label={t('screens.settings')}>
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {ROWS.map((row) => (
            <li key={row.to}>
              <Link to={row.to} className={rowClass}>
                <Icon icon={row.icon} size="button" className="text-plum-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block text-body text-plum">{t(`screens.${row.title}`)}</span>
                  <span className="block text-small text-plum-muted">
                    {t(`settings.rows.${row.key}`)}
                  </span>
                </span>
                <Icon icon={ChevronRight} size="inline" className="text-plum-muted" />
              </Link>
            </li>
          ))}
          {/* Built in later phases: shown so people know they are coming, but not usable yet. */}
          {(['notifications', 'discreet'] as const).map((key) => (
            <li key={key} className="flex min-h-14 items-center gap-3 px-5 py-3 opacity-70">
              <Icon
                icon={key === 'notifications' ? Bell : EyeOff}
                size="button"
                className="text-plum-muted"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-body text-plum">{t(`settings.soon.${key}.title`)}</span>
                <span className="block text-small text-plum-muted">
                  {t(`settings.soon.${key}.hint`)}
                </span>
              </span>
              <Badge>{t('settings.soon.badge')}</Badge>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setConfirmingSignOut(true)} className={rowClass}>
              <Icon icon={LogOut} size="button" className="text-plum-muted" />
              <span className="text-body text-plum">{t('settings.signOut.row')}</span>
            </button>
          </li>
        </ul>
      </section>

      <ConfirmDialog
        open={confirmingSignOut}
        onClose={() => setConfirmingSignOut(false)}
        onConfirm={() => signOut()}
        title={t('settings.signOut.title')}
        description={t('settings.signOut.description')}
        confirmLabel={t('settings.signOut.confirm')}
        destructive
      />
    </div>
  )
}
