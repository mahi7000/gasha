import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/features/auth/api'
import { useSessionStore } from '@/store/session'
import { aiApi } from './api'

export const useClassify = () =>
  useMutation({
    mutationFn: ({ text, uiLanguage }: { text: string; uiLanguage: 'am' | 'en' }) =>
      aiApi.classify(text, uiLanguage),
  })

export const useOcr = () => useMutation({ mutationFn: aiApi.ocr })

export const useAiFeedback = () =>
  useMutation({
    mutationFn: ({
      helpful,
      category,
      severity,
    }: {
      helpful: boolean
      category: string
      severity: string
    }) => aiApi.feedback(helpful, category, severity),
  })

/** Saves the first-time consent in the profile (FR-AI-12), and updates the signed-in user. */
export function useAiConsent() {
  const setUser = useSessionStore((state) => state.setUser)
  return useMutation({
    mutationFn: () => authApi.updateProfile({ aiConsent: true }),
    onSuccess: setUser,
  })
}
