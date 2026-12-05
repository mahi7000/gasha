import { openDB } from 'idb'
import type { IDBPDatabase } from 'idb'

/**
 * IndexedDB wrapper. `meta` holds the PIN record and the device encryption
 * key; `drafts` will hold encrypted report drafts from Phase 2.
 */
const DB_NAME = 'gasha'
const STORES = ['meta', 'drafts'] as const
type StoreName = (typeof STORES)[number]

let dbPromise: Promise<IDBPDatabase> | null = null

function getDb() {
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(db) {
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name)
      }
    },
  })
  return dbPromise
}

export const storage = {
  async get<T>(store: StoreName, key: string): Promise<T | undefined> {
    return (await getDb()).get(store, key) as Promise<T | undefined>
  },
  async set(store: StoreName, key: string, value: unknown): Promise<void> {
    await (await getDb()).put(store, value, key)
  },
  async delete(store: StoreName, key: string): Promise<void> {
    await (await getDb()).delete(store, key)
  },
  async keys(store: StoreName): Promise<string[]> {
    return (await (await getDb()).getAllKeys(store)).map(String)
  },
  async clear(store: StoreName): Promise<void> {
    await (await getDb()).clear(store)
  },
}

/** Removes everything stored on this device (used on sign-out and "forgot PIN"). */
export async function wipeLocalData(): Promise<void> {
  const db = await getDb()
  for (const name of STORES) await db.clear(name)
}
