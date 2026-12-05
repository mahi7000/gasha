import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PrefsState {
  /** Pre-login onboarding slides finished. */
  onboardingDone: boolean
  /** Install guide shown or skipped. */
  installGuideDone: boolean
  /** Auto-lock after this many ms of inactivity. */
  idleTimeoutMs: number
  /** Opt-in shake gesture for Quick Exit (a bonus; the chip is the main control). */
  shakeToExit: boolean
  setOnboardingDone: () => void
  setInstallGuideDone: () => void
  setIdleTimeoutMs: (ms: number) => void
  setShakeToExit: (on: boolean) => void
}

/** Non-sensitive preferences only. Nothing secret is ever stored here. */
export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      onboardingDone: false,
      installGuideDone: false,
      idleTimeoutMs: 5 * 60 * 1000,
      shakeToExit: false,
      setOnboardingDone: () => set({ onboardingDone: true }),
      setInstallGuideDone: () => set({ installGuideDone: true }),
      setIdleTimeoutMs: (idleTimeoutMs) => set({ idleTimeoutMs }),
      setShakeToExit: (shakeToExit) => set({ shakeToExit }),
    }),
    { name: 'gasha.prefs' },
  ),
)
