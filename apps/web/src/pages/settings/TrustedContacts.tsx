import { useState } from 'react'
import { Plus, Trash2, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import {
  MAX_CONTACTS,
  useAddContact,
  useRemoveContact,
  useTrustedContacts,
} from '@/features/settings/contacts'
import { formatEthiopianPhone, normalizeEthiopianPhone } from '@/utils/phone'

/** Up to three people to reach in an emergency. Their numbers stay on this phone, encrypted (FR-SAFE-03). */
export default function TrustedContacts() {
  const { t } = useTranslation()
  const contacts = useTrustedContacts()
  const add = useAddContact()
  const remove = useRemoveContact()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})

  const list = contacts.data ?? []
  const full = list.length >= MAX_CONTACTS

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const normalised = normalizeEthiopianPhone(phone)
    const next = {
      name: name.trim() ? undefined : t('contacts.errors.name'),
      phone: normalised ? undefined : t('auth.errors.phoneInvalid'),
    }
    setErrors(next)
    if (next.name || next.phone || !normalised) return
    add.mutate(
      { name: name.trim().slice(0, 40), phone: normalised },
      {
        onSuccess: () => {
          setName('')
          setPhone('')
        },
      },
    )
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <p className="flex items-start gap-2 text-body text-plum-muted">
        <Icon icon={Users} size="inline" className="mt-1 shrink-0" />
        {t('contacts.intro')}
      </p>

      {list.length === 0 && !contacts.isPending ? (
        <EmptyState
          icon={Users}
          title={t('contacts.empty.title')}
          description={t('contacts.empty.body')}
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((contact) => (
            <li
              key={contact.id}
              className="flex items-center gap-3 rounded-card border border-line bg-surface p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-body font-semibold">{contact.name}</p>
                <p className="tabular text-small text-plum-muted">
                  {formatEthiopianPhone(contact.phone)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => remove.mutate(contact.id)}
                aria-label={t('contacts.remove', { name: contact.name })}
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
              >
                <Icon icon={Trash2} size="inline" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Card>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <h2>{t('contacts.add')}</h2>
          {full ? (
            <p className="text-body text-plum-muted">
              {t('contacts.full', { count: MAX_CONTACTS })}
            </p>
          ) : null}
          <Input
            label={t('contacts.name')}
            value={name}
            maxLength={40}
            disabled={full}
            autoComplete="off"
            error={errors.name}
            onChange={(event) => setName(event.target.value)}
          />
          <Input
            type="tel"
            inputMode="tel"
            label={t('auth.login.phoneLabel')}
            helper={t('auth.login.phoneHelper')}
            value={phone}
            disabled={full}
            autoComplete="off"
            error={errors.phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <Button
            type="submit"
            icon={Plus}
            disabled={full}
            loading={add.isPending}
            className="self-start"
          >
            {t('contacts.addAction')}
          </Button>
        </form>
      </Card>

      <Card tone="peach">
        <p className="text-small">{t('contacts.sosNote')}</p>
      </Card>
    </div>
  )
}
