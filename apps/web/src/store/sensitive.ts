import { create } from 'zustand'

interface SensitiveState {
  /** In-memory working copies of anything sensitive (report text, AI Check input...). */
  drafts: Record<string, unknown>
  setDraft: (key: string, value: unknown) => void
  clearDraft: (key: string) => void
  /** Called by Quick Exit and when the app locks. */
  wipe: () => void
}

export const useSensitiveStore = create<SensitiveState>((set) => ({
  drafts: {},
  setDraft: (key, value) => set((state) => ({ drafts: { ...state.drafts, [key]: value } })),
  clearDraft: (key) =>
    set((state) => {
      const rest = { ...state.drafts }
      delete rest[key]
      return { drafts: rest }
    }),
  wipe: () => set({ drafts: {} }),
}))

/**
 * Like useState, but the value lives in the sensitive store, so Quick Exit and the
 * app lock erase it. Use it for anything a person types that should not outlive the screen.
 */
export function useSensitiveDraft<T>(key: string, fallback: T): [T, (value: T) => void] {
  const value = useSensitiveStore((state) => state.drafts[key]) as T | undefined
  const setDraft = useSensitiveStore((state) => state.setDraft)
  return [value === undefined ? fallback : value, (next) => setDraft(key, next)]
}
