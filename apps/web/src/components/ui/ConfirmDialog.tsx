import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { Sheet } from './Sheet'

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  description: string
  confirmLabel: string
  /** Wording for the confirm button when the action is destructive. */
  destructive?: boolean
  /**
   * Irreversible actions ask a second time (FR-REP-14, FR-AUTH-08). The second
   * step replaces the description and button label, so the person has to read it.
   */
  second?: { description: string; confirmLabel: string }
}

function ConfirmBody({
  onClose,
  onConfirm,
  description,
  confirmLabel,
  destructive,
  second,
}: Omit<ConfirmDialogProps, 'open' | 'title'>) {
  const { t } = useTranslation()
  // Lives inside the Sheet's children, which only mount while open, so it resets itself.
  const [step, setStep] = useState<1 | 2>(1)
  const [pending, setPending] = useState(false)
  const final = step === 2 || !second

  const confirm = async () => {
    if (!final) {
      setStep(2)
      return
    }
    setPending(true)
    try {
      await onConfirm()
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <p role={step === 2 ? 'alert' : undefined} className="text-body">
        {step === 2 && second ? second.description : description}
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          {t('common.cancel')}
        </Button>
        <Button
          variant={destructive ? 'danger' : 'primary'}
          loading={pending}
          onClick={() => void confirm()}
        >
          {step === 2 && second ? second.confirmLabel : confirmLabel}
        </Button>
      </div>
    </div>
  )
}

/** Asks before something that cannot be undone, or that signs the person out. */
export function ConfirmDialog({ open, onClose, title, ...body }: ConfirmDialogProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <ConfirmBody onClose={onClose} {...body} />
    </Sheet>
  )
}
