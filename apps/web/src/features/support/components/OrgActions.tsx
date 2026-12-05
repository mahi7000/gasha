import { MapPinned, PhoneCall, Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, buttonClasses } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { toast } from '@/components/ui/Toast'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/utils/cn'
import type { Organisation } from '../schemas'
import { useOrgName } from '../useOrgName'

/** One-tap call, copy the number, directions and share (FR-SUP-04). */
export function OrgActions({ org }: { org: Organisation }) {
  const { t } = useTranslation()
  const name = useOrgName()
  const title = name.primary(org)
  const dial = org.phone.replace(/[^\d+]/g, '')
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${org.name.en} ${t(`support.cities.${org.city}`)}`)}`

  const share = async () => {
    const text = `${title}\n${org.phone}`
    // Use the phone's own share sheet when there is one, otherwise copy the details.
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text })
      } catch {
        // The person closed the share sheet: nothing to do.
      }
    } else if (await copyText(text)) {
      toast.success(t('common.copied'))
    } else {
      toast.error(t('errors.copyFailed'))
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <a href={`tel:${dial}`} className={buttonClasses({ fullWidth: true })}>
        <PhoneCall size={24} aria-hidden="true" />
        {t('support.actions.call')} <span className="tabular">{org.phone}</span>
      </a>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <CopyButton text={org.phone} label={t('support.actions.copy')} />
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonClasses({ variant: 'secondary' }))}
        >
          <MapPinned size={24} aria-hidden="true" />
          {t('support.actions.directions')}
        </a>
        <Button variant="secondary" icon={Share2} onClick={() => void share()}>
          {t('common.share')}
        </Button>
      </div>
    </div>
  )
}
