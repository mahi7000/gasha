import { Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'
import { AuthPage } from '@/components/layout/AuthPage'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { isIos, isStandalone, useInstallPrompt } from '@/hooks/useInstallPrompt'
import { usePrefsStore } from '@/store/prefs'

/** Optional step: installing makes GASHA open like an app and enables notifications. */
export default function Install() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setInstallGuideDone = usePrefsStore((state) => state.setInstallGuideDone)
  const { canInstall, install } = useInstallPrompt()

  if (isStandalone()) return <Navigate to="/onboarding" replace />

  const finish = () => {
    setInstallGuideDone()
    void navigate('/onboarding')
  }
  const steps = [t('install.iosStep1'), t('install.iosStep2'), t('install.iosStep3')]

  return (
    <AuthPage back>
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo size={80} />
        <h1>{t('install.title')}</h1>
        <p className="text-body text-plum-muted">{t('install.subtitle')}</p>
      </div>

      <div className="mt-8">
        {canInstall ? (
          <Button
            fullWidth
            icon={Download}
            onClick={() => {
              void install().then(finish)
            }}
          >
            {t('install.androidAction')}
          </Button>
        ) : isIos() ? (
          <Card>
            <h2 className="mb-3">{t('install.iosTitle')}</h2>
            <ol className="flex flex-col gap-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-body">
                  <span className="tabular inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-magenta-soft text-label text-magenta-strong">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>
        ) : (
          <p className="text-center text-body text-plum-muted">{t('install.other')}</p>
        )}
      </div>

      <div className="mt-auto pt-8">
        <Button variant="ghost" fullWidth onClick={finish}>
          {t('install.skip')}
        </Button>
      </div>
    </AuthPage>
  )
}
