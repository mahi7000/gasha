import { openDB } from 'idb'
import type { IDBPDatabase } from 'idb'

/**
 * File storage for the mock API (evidence files, voice notes). IndexedDB rather than
 * localStorage because files are large. A separate database from the app's own
 * `gasha` one, so signing out does not erase it: it plays the part of the server's
 * private storage bucket.
 */
let dbPromise: Promise<IDBPDatabase> | null = null

function getDb() {
  dbPromise ??= openDB('gasha-mock', 1, {
    upgrade(db) {
      db.createObjectStore('blobs')
    },
  })
  return dbPromise
}

export const mockBlobs = {
  async put(id: string, blob: Blob): Promise<void> {
    await (await getDb()).put('blobs', blob, id)
  },
  async get(id: string): Promise<Blob | undefined> {
    return (await getDb()).get('blobs', id) as Promise<Blob | undefined>
  },
  async delete(id: string): Promise<void> {
    await (await getDb()).delete('blobs', id)
  },
}
