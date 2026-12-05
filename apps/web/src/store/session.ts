import { create } from 'zustand'

export interface User {
  id: string
  alias: string | null
  avatarKey: string | null
  phoneVerified: boolean
  language: 'am' | 'en'
  aiConsent: boolean
  cooldownUntil: string | null
}

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous'

interface SessionState {
  status: SessionStatus
  /** Lives in memory only. Never written to localStorage or sessionStorage (plan 1.12.9). */
  accessToken: string | null
  user: User | null
  setSession: (accessToken: string, user: User) => void
  setUser: (user: User) => void
  clear: () => void
}

export const useSessionStore = create<SessionState>((set) => ({
  status: 'loading',
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => set({ status: 'authenticated', accessToken, user }),
  setUser: (user) => set({ user }),
  clear: () => set({ status: 'anonymous', accessToken: null, user: null }),
}))
