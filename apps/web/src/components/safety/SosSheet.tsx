import { LifeBuoy, PhoneCall, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { Sheet } from '@/components/ui/Sheet'
import { buttonClasses } from '@/components/ui/Button'
import { EMERGENCY_SERVICES } from '@/config/emergency'
import { useSosStore } from '@/store/sos'
import { cn } from '@/utils/cn'

/** SOS (FR-SAFE-02). Calls use tel: links, so they work with no app code running. */
export function SosSheet() {
  const { t } = useTranslation()
  const open = useSosStore((state) => state.open)
  const close = useSosStore((state) => state.closeSos)
  return (
    <Sheet open={open} onClose={close} title={t('sos.title')} description={t('sos.description')}>
      <ul className="flex flex-col gap-3">
        {EMERGENCY_SERVICES.map((service, index) => (
          <li key={service.id}>
            <a
              href={`tel:${service.number}`}
              className={cn(
                buttonClasses({ variant: index === 0 ? 'primary' : 'secondary', fullWidth: true }),
                'justify-between',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Icon icon={PhoneCall} size="button" />
                {t('sos.call', { name: t(`sos.services.${service.id}`) })}
              </span>
              <span className="tabular">{service.number}</span>
            </a>
          </li>
        ))}
        <li className="flex items-start gap-3 rounded-btn border border-dashed border-line p-3 text-plum-muted">
          <Icon icon={Users} size="inline" className="mt-0.5" />
          <div>
            <p className="text-label text-plum">{t('sos.trusted.title')}</p>
            <p className="text-small">{t('sos.trusted.hint')}</p>
          </div>
        </li>
        <li>
          <Link
            to="/support"
            onClick={close}
            className={buttonClasses({ variant: 'ghost', fullWidth: true })}
          >
            <Icon icon={LifeBuoy} size="button" />
            {t('sos.support')}
          </Link>
        </li>
      </ul>
    </Sheet>
  )
}
