import { LifeBuoy, MessageSquare, PhoneCall, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { Sheet } from '@/components/ui/Sheet'
import { buttonClasses } from '@/components/ui/Button'
import { EMERGENCY_SERVICES } from '@/config/emergency'
import { useTrustedContacts } from '@/features/settings/contacts'
import { useSosStore } from '@/store/sos'
import { cn } from '@/utils/cn'

/** SOS (FR-SAFE-02). Calls use tel: links, so they work with no app code running. */
export function SosSheet() {
  const { t } = useTranslation()
  const open = useSosStore((state) => state.open)
  const close = useSosStore((state) => state.closeSos)
  const contacts = useTrustedContacts()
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
        {contacts.data && contacts.data.length > 0 ? (
          // Trusted contacts: call, or send the pre-written message (FR-SAFE-03).
          contacts.data.map((contact) => (
            <li
              key={contact.id}
              className="flex items-center gap-2 rounded-btn border border-line p-3"
            >
              <span className="min-w-0 flex-1 truncate text-body">{contact.name}</span>
              <a href={`tel:${contact.phone}`} className={buttonClasses({ variant: 'secondary' })}>
                <Icon icon={PhoneCall} size="inline" />
                {t('sos.trusted.call')}
              </a>
              <a
                href={`sms:${contact.phone}?body=${encodeURIComponent(t('sos.trusted.text'))}`}
                className={buttonClasses({ variant: 'secondary' })}
                aria-label={t('sos.trusted.message', { name: contact.name })}
              >
                <Icon icon={MessageSquare} size="inline" />
              </a>
            </li>
          ))
        ) : (
          <li className="flex items-start gap-3 rounded-btn border border-dashed border-line p-3 text-plum-muted">
            <Icon icon={Users} size="inline" className="mt-0.5" />
            <div>
              <p className="text-label text-plum">{t('sos.trusted.title')}</p>
              <p className="text-small">
                {t('sos.trusted.hint')}{' '}
                <Link
                  to="/settings/trusted-contacts"
                  onClick={close}
                  className="text-magenta-strong underline underline-offset-4"
                >
                  {t('sos.trusted.add')}
                </Link>
              </p>
            </div>
          </li>
        )}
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
