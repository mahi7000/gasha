import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ChoiceChips } from '@/features/reports/components/ChoiceChips'
import { RoutingGuide } from '@/features/reports/components/RoutingGuide'
import { INCIDENT_TYPES } from '@/features/reports/options'
import type { IncidentType } from '@/features/reports/options'

/** Where to report, for any kind of incident, without needing a report first (FR-REP-10). */
export default function Routing() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const requested = params.get('type')
  const type: IncidentType = (INCIDENT_TYPES as readonly string[]).includes(requested ?? '')
    ? (requested as IncidentType)
    : 'harassment'

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <p className="text-body text-plum-muted">{t('routing.intro')}</p>
      <ChoiceChips
        legend={t('reports.fields.incidentType')}
        options={INCIDENT_TYPES.map((value) => ({
          value,
          label: t(`reports.incidentTypes.${value}`),
        }))}
        selected={[type]}
        onToggle={(value) => setParams({ type: value }, { replace: true })}
      />
      <RoutingGuide incidentType={type} />
    </div>
  )
}
