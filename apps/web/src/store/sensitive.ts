import { create } from 'zustand'

interface SensitiveState {
  /** In-memory working copies of anything sensitive (report text, AI Check input...). */
  drafts: Record<string, unknown>
  setDraft: (key: string, value: unknown) => void
  /** Called by Quick Exit and when the app locks. */
  wipe: () => void
}

export const useSensitiveStore = create<SensitiveState>((set) => ({
  drafts: {},
  setDraft: (key, value) => set((state) => ({ drafts: { ...state.drafts, [key]: value } })),
  wipe: () => set({ drafts: {} }),
}))
