import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorText } from '@/components/ui/Field'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Select } from '@/components/ui/Select'
import { OrgCard } from '@/features/support/components/OrgCard'
import { useTriage } from '@/features/support/hooks'
import { CITIES, TRIAGE_INCIDENTS, TRIAGE_NEEDS } from '@/features/support/schemas'
import type { TriageAnswers } from '@/features/support/schemas'
import { errorMessage } from '@/lib/api/client'
import { useSosStore } from '@/store/sos'

const START: TriageAnswers = {
  incident: 'harassment',
  danger: false,
  need: 'counselling',
  city: 'any',
}

/** Four short questions, then the services that fit, with danger handled first (FR-SUP-06). */
export default function HelpMeChoose() {
  const { t } = useTranslation()
  const openSos = useSosStore((state) => state.openSos)
  const [answers, setAnswers] = useState<TriageAnswers>(START)
  const triage = useTriage()
  const result = triage.data

  if (result) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-5">
        {result.urgent ? (
          <Card role="alert" className="flex flex-col gap-3">
            <p className="text-body font-semibold">{t('support.helpMe.urgent')}</p>
            <Button onClick={openSos}>{t('sos.title')}</Button>
          </Card>
        ) : null}
        <div>
          <h2>{t('support.helpMe.resultTitle')}</h2>
          <p className="mt-1 text-body text-plum-muted">
            {t('support.helpMe.needs', {
              list: result.needs.map((need) => t(`support.needs.${need}`)).join(', '),
            })}
          </p>
        </div>
        {result.organisations.length === 0 ? (
          <p className="text-body">{t('support.empty.body')}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {result.organisations.map((org) => (
              <OrgCard key={org.id} org={org} />
            ))}
          </div>
        )}
        <Button variant="secondary" onClick={() => triage.reset()}>
          {t('support.helpMe.again')}
        </Button>
      </div>
    )
  }

  return (
    <form
      className="mx-auto flex max-w-xl flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        triage.mutate(answers)
      }}
    >
      <p className="text-body text-plum-muted">{t('support.helpMe.intro')}</p>
      <RadioGroup
        legend={t('support.helpMe.q1')}
        name="incident"
        value={answers.incident}
        onChange={(value) =>
          setAnswers({ ...answers, incident: value as TriageAnswers['incident'] })
        }
        options={TRIAGE_INCIDENTS.map((value) => ({
          value,
          label: t(`reports.incidentTypes.${value}`),
        }))}
      />
      <RadioGroup
        legend={t('support.helpMe.q2')}
        name="danger"
        value={answers.danger ? 'yes' : 'no'}
        onChange={(value) => setAnswers({ ...answers, danger: value === 'yes' })}
        options={[
          { value: 'no', label: t('common.no') },
          { value: 'yes', label: t('common.yes'), description: t('support.helpMe.dangerHint') },
        ]}
      />
      <RadioGroup
        legend={t('support.helpMe.q3')}
        name="need"
        value={answers.need}
        onChange={(value) => setAnswers({ ...answers, need: value as TriageAnswers['need'] })}
        options={TRIAGE_NEEDS.map((value) => ({ value, label: t(`support.needs.${value}`) }))}
      />
      <Select
        label={t('support.helpMe.q4')}
        value={answers.city}
        onChange={(event) =>
          setAnswers({ ...answers, city: event.target.value as TriageAnswers['city'] })
        }
        options={[
          { value: 'any', label: t('support.filters.anyCity') },
          ...CITIES.map((city) => ({ value: city, label: t(`support.cities.${city}`) })),
        ]}
      />
      {triage.isError ? <ErrorText>{errorMessage(triage.error)}</ErrorText> : null}
      <Button type="submit" fullWidth loading={triage.isPending}>
        {t('support.helpMe.submit')}
      </Button>
    </form>
  )
}
