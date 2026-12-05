import { decrypt, encrypt, getDeviceKey } from '@/lib/crypto'
import type { Encrypted } from '@/lib/crypto'
import { storage } from '@/lib/storage'
import { emptyDraft } from './schemas'
import type { ReportDraft } from './schemas'

/**
 * Report drafts live only on this device, in IndexedDB, encrypted with the device
 * key (AES-GCM). Voice notes sit next to them under "voice:<id>".
 */
const voiceKey = (id: string) => `voice:${id}`

export async function saveDraft(draft: ReportDraft): Promise<void> {
  const stored = await encrypt(
    JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }),
    await getDeviceKey(),
  )
  await storage.set('drafts', draft.id, stored)
}

export async function loadDraft(id: string): Promise<ReportDraft | null> {
  const stored = await storage.get<Encrypted>('drafts', id)
  if (!stored) return null
  try {
    const parsed = JSON.parse(await decrypt(stored, await getDeviceKey())) as Partial<ReportDraft>
    // Defaults first, so a draft saved by an older version still opens.
    return { ...emptyDraft(id), ...parsed, id }
  } catch {
    return null
  }
}

export async function listDrafts(): Promise<ReportDraft[]> {
  // Voice notes and campaign drafts share this store but are not report drafts.
  const ids = (await storage.keys('drafts')).filter(
    (key) => !key.startsWith('voice:') && !key.startsWith('campaign:'),
  )
  const drafts = await Promise.all(ids.map(loadDraft))
  return drafts
    .filter((draft): draft is ReportDraft => draft !== null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function deleteDraft(id: string): Promise<void> {
  await storage.delete('drafts', id)
  await storage.delete('drafts', voiceKey(id))
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.readAsDataURL(blob)
  })
}

export async function saveVoice(id: string, blob: Blob): Promise<void> {
  const stored = await encrypt(await blobToBase64(blob), await getDeviceKey())
  await storage.set('drafts', voiceKey(id), { mime: blob.type, ...stored })
}

export async function loadVoice(id: string): Promise<Blob | null> {
  const stored = await storage.get<Encrypted & { mime: string }>('drafts', voiceKey(id))
  if (!stored) return null
  try {
    const base64 = await decrypt(stored, await getDeviceKey())
    return await (await fetch(`data:${stored.mime || 'audio/webm'};base64,${base64}`)).blob()
  } catch {
    return null
  }
}

export const deleteVoice = (id: string) => storage.delete('drafts', voiceKey(id))
