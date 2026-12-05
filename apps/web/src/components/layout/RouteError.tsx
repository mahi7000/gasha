import { useTranslation } from 'react-i18next'
import { ErrorState } from '@/components/ui/ErrorState'

/**
 * What a person sees if a screen fails to load, for example a page that was never
 * cached while offline. Plain words and a retry, never a stack trace (guide 6.8).
 */
export function RouteError() {
  const { t } = useTranslation()
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-5">
      <ErrorState description={t('ui.error.loadFailed')} onRetry={() => window.location.reload()} />
    </main>
  )
}
