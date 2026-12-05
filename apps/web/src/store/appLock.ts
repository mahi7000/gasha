import { create } from 'zustand'
import { hashPin, verifyPin } from '@/lib/crypto'
import type { PinRecord } from '@/lib/crypto'
import { storage } from '@/lib/storage'
import { useSensitiveStore } from './sensitive'

export const PIN_LENGTH = 6
export const MAX_ATTEMPTS = 5
export const COOLDOWN_SECONDS = 30
const PIN_KEY = 'pin'

interface AppLockState {
  /** Finished reading the PIN record from IndexedDB. */
  ready: boolean
  /** A PIN has been set up on this device. */
  enabled: boolean
  locked: boolean
  failedAttempts: number
  cooldownUntil: number
  init: () => Promise<void>
  setupPin: (pin: string) => Promise<void>
  /** Returns true when the PIN is right. Unlocks the app. */
  unlock: (pin: string) => Promise<boolean>
  /**
   * Checks the PIN without changing the lock state, for re-authentication before
   * something private opens (the Evidence Vault, changing the PIN). Shares the
   * attempt counter and cool-down with unlock, so it cannot be used to guess faster.
   */
  verify: (pin: string) => Promise<boolean>
  /** Locks the screen and clears sensitive data held in memory (plan 4.2.3). */
  lock: () => void
  disable: () => Promise<void>
}

export const useAppLockStore = create<AppLockState>((set, get) => {
  const check = async (pin: string): Promise<boolean> => {
    if (Date.now() < get().cooldownUntil) return false
    const record = await storage.get<PinRecord>('meta', PIN_KEY)
    if (!record) {
      set({ locked: false, enabled: false })
      return true
    }
    if (await verifyPin(pin, record)) {
      set({ failedAttempts: 0, cooldownUntil: 0 })
      return true
    }
    const failedAttempts = get().failedAttempts + 1
    set(
      failedAttempts >= MAX_ATTEMPTS
        ? { failedAttempts: 0, cooldownUntil: Date.now() + COOLDOWN_SECONDS * 1000 }
        : { failedAttempts },
    )
    return false
  }

  return {
    ready: false,
    enabled: false,
    locked: false,
    failedAttempts: 0,
    cooldownUntil: 0,

    init: async () => {
      const record = await storage.get<PinRecord>('meta', PIN_KEY)
      // A device with a PIN starts locked on every fresh launch.
      set({ ready: true, enabled: Boolean(record), locked: Boolean(record) })
    },

    setupPin: async (pin) => {
      await storage.set('meta', PIN_KEY, await hashPin(pin))
      set({ enabled: true, locked: false, failedAttempts: 0, cooldownUntil: 0 })
    },

    unlock: async (pin) => {
      const ok = await check(pin)
      if (ok) set({ locked: false })
      return ok
    },

    verify: check,

    lock: () => {
      if (!get().enabled) return
      useSensitiveStore.getState().wipe()
      set({ locked: true })
    },

    disable: async () => {
      await storage.delete('meta', PIN_KEY)
      set({ enabled: false, locked: false, failedAttempts: 0, cooldownUntil: 0 })
    },
  }
})
