import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Sheet } from '@/components/ui/Sheet'
import { toast } from '@/components/ui/Toast'
import { errorMessage } from '@/lib/api/client'
import { FLAG_REASONS } from '../constants'
import type { FlagReason } from '../constants'
import { useFlag } from '../hooks'

function FlagForm({ id, onDone }: { id: string; onDone: () => void }) {
  const { t } = useTranslation()
  const [reason, setReason] = useState<FlagReason | null>(null)
  const flag = useFlag(id)
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!reason) return
        flag.mutate(reason, {
          onSuccess: () => {
            toast.success(t('dimtsachin.flag.thanks'))
            onDone()
          },
        })
      }}
    >
      <RadioGroup
        legend={t('dimtsachin.flag.legend')}
        name="flag-reason"
        value={reason ?? undefined}
        onChange={(value) => setReason(value as FlagReason)}
        options={FLAG_REASONS.map((value) => ({
          value,
          label: t(`dimtsachin.flag.reasons.${value}.label`),
          description: t(`dimtsachin.flag.reasons.${value}.hint`),
        }))}
      />
      {flag.isError ? <ErrorText>{errorMessage(flag.error)}</ErrorText> : null}
      <Button type="submit" disabled={!reason} loading={flag.isPending}>
        {t('dimtsachin.flag.submit')}
      </Button>
    </form>
  )
}

/** Anyone can flag a campaign for a moderator to look at (FR-DIM-13). */
export function FlagSheet({
  id,
  open,
  onClose,
}: {
  id: string
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('dimtsachin.flag.title')}
      description={t('dimtsachin.flag.description')}
    >
      <FlagForm id={id} onDone={onClose} />
    </Sheet>
  )
}
