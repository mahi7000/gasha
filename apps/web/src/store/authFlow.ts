import { create } from 'zustand'

export type AuthChannel = 'phone' | 'email'

interface AuthFlowState {
  channel: AuthChannel
  /** Kept in memory, not in the URL, so phone numbers never appear in history. */
  identifier: string
  ageConfirmed: boolean
  /** Server says when the next code may be requested. */
  resendAvailableAt: number
  start: (
    channel: AuthChannel,
    identifier: string,
    ageConfirmed: boolean,
    resendAfterSeconds: number,
  ) => void
  setResendAfter: (seconds: number) => void
  reset: () => void
}

const initial = {
  channel: 'phone' as AuthChannel,
  identifier: '',
  ageConfirmed: false,
  resendAvailableAt: 0,
}

export const useAuthFlowStore = create<AuthFlowState>((set) => ({
  ...initial,
  start: (channel, identifier, ageConfirmed, resendAfterSeconds) =>
    set({
      channel,
      identifier,
      ageConfirmed,
      resendAvailableAt: Date.now() + resendAfterSeconds * 1000,
    }),
  setResendAfter: (seconds) => set({ resendAvailableAt: Date.now() + seconds * 1000 }),
  reset: () => set(initial),
}))
