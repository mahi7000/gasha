import { create } from 'zustand'

interface SosState {
  open: boolean
  openSos: () => void
  closeSos: () => void
}

/** One place to open the SOS sheet from the tab bar, sidebar, or Home. */
export const useSosStore = create<SosState>((set) => ({
  open: false,
  openSos: () => set({ open: true }),
  closeSos: () => set({ open: false }),
}))
