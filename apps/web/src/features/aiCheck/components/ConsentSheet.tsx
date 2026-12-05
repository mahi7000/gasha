import { ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Sheet } from '@/components/ui/Sheet'
import { errorMessage } from '@/lib/api/client'

interface ConsentSheetProps {
  open: boolean
  onClose: () => void
  onAgree: () => void
  pending: boolean
  error: unknown
}

/** Shown the first time only (FR-AI-12). Saying yes is stored in the profile, not in a cookie. */
export function ConsentSheet({ open, onClose, onAgree, pending, error }: ConsentSheetProps) {
  const { t } = useTranslation()
  return (
    <Sheet open={open} onClose={onClose} title={t('aiCheck.consent.title')}>
      <div className="flex flex-col gap-4">
        <ul className="flex flex-col gap-3">
          {(['sent', 'masked', 'notStored'] as const).map((key) => (
            <li key={key} className="flex items-start gap-3 text-body">
              <Icon icon={ShieldCheck} size="inline" className="mt-1 shrink-0 text-success" />
              {t(`aiCheck.consent.${key}`)}
            </li>
          ))}
        </ul>
        {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            {t('aiCheck.consent.decline')}
          </Button>
          <Button loading={pending} onClick={onAgree}>
            {t('aiCheck.consent.agree')}
          </Button>
        </div>
      </div>
    </Sheet>
  )
}
