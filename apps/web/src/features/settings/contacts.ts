import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { decrypt, encrypt, getDeviceKey } from '@/lib/crypto'
import type { Encrypted } from '@/lib/crypto'
import { storage } from '@/lib/storage'

/** Trusted contacts live only on this phone, encrypted with the device key (FR-SAFE-03). */
export interface TrustedContact {
  id: string
  name: string
  /** Normalised, like +251912345678. */
  phone: string
}

export const MAX_CONTACTS = 3
const KEY = 'trusted-contacts'

export async function loadContacts(): Promise<TrustedContact[]> {
  const stored = await storage.get<Encrypted>('meta', KEY)
  if (!stored) return []
  try {
    return JSON.parse(await decrypt(stored, await getDeviceKey())) as TrustedContact[]
  } catch {
    return []
  }
}

async function saveContacts(contacts: TrustedContact[]): Promise<void> {
  await storage.set('meta', KEY, await encrypt(JSON.stringify(contacts), await getDeviceKey()))
}

export const contactKeys = { all: ['settings', 'contacts'] as const }

/** Read from the device, so it works with no connection, and in an emergency. */
export const useTrustedContacts = () =>
  useQuery({
    queryKey: contactKeys.all,
    queryFn: loadContacts,
    networkMode: 'always',
    staleTime: 0,
  })

export function useAddContact() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: Omit<TrustedContact, 'id'>) => {
      const current = await loadContacts()
      if (current.length >= MAX_CONTACTS) throw new Error('Too many contacts.')
      await saveContacts([...current, { ...input, id: crypto.randomUUID().slice(0, 8) }])
    },
    onSuccess: () => client.invalidateQueries({ queryKey: contactKeys.all }),
  })
}

export function useRemoveContact() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      saveContacts((await loadContacts()).filter((contact) => contact.id !== id)),
    onSuccess: () => client.invalidateQueries({ queryKey: contactKeys.all }),
  })
}
