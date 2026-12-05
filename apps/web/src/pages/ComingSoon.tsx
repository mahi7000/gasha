import { Hammer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui/EmptyState'
import { useRouteHandle } from '@/routes/useRouteHandle'

/** Stand-in for screens built in later phases, so every route and tab already works. */
export function ComingSoon() {
  const { t } = useTranslation()
  const handle = useRouteHandle()
  return (
    <EmptyState
      icon={Hammer}
      title={handle.titleKey ? t(`screens.${handle.titleKey}`) : t('common.loading')}
      description={t('comingSoon.description')}
    />
  )
}
