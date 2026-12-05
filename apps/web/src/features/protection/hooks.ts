import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { homeKeys } from '@/features/home/hooks'
import { isLanguage } from '@/i18n'
import type { Language } from '@/i18n'
import { optimistic } from '@/lib/optimistic'
import { protectionApi } from './api'
import { ALL_ITEM_IDS } from './catalog'
import { loadCheckupSteps, loadImpersonation } from './content'
import type { Checkup } from './schemas'

export const protectionKeys = {
  all: ['protection'] as const,
  checkup: ['protection', 'checkup'] as const,
}

export const useCheckup = () =>
  useQuery({ queryKey: protectionKeys.checkup, queryFn: protectionApi.getCheckup })

interface ToggleVariables {
  itemId: string
  done: boolean
}

/** Flips one checklist item at once and rolls back if the request fails (plan 2.1.3). */
export function useToggleCheckupItem() {
  const client = useQueryClient()
  const update = optimistic<Checkup, ToggleVariables>(
    client,
    protectionKeys.checkup,
    (cache, { itemId, done }) => {
      if (!cache) return cache
      const set = new Set(cache.done)
      if (done) set.add(itemId)
      else set.delete(itemId)
      const next = [...set]
      return { ...cache, done: next, score: Math.round((next.length / ALL_ITEM_IDS.length) * 100) }
    },
  )

  return useMutation({
    mutationFn: ({ itemId, done }: ToggleVariables) => protectionApi.setItem(itemId, done),
    ...update,
    onSettled: () => {
      void update.onSettled()
      // Home shows the same score and next step.
      void client.invalidateQueries({ queryKey: homeKeys.all })
    },
  })
}

export const useCheckLink = () => useMutation({ mutationFn: protectionApi.checkLink })

const guideLanguage = (value: string): Language => (isLanguage(value) ? value : 'am')

/** Step lists for the current language, loaded on demand and then kept (see content/index.ts). */
export function useCheckupSteps() {
  const { i18n } = useTranslation()
  const language = guideLanguage(i18n.language)
  return useQuery({
    queryKey: ['content', 'checkup-steps', language],
    queryFn: () => loadCheckupSteps(language),
    staleTime: Infinity,
  })
}

/** Impersonation steps and report text in a chosen language (the text may differ from the UI language). */
export function useImpersonationContent(language: Language) {
  return useQuery({
    queryKey: ['content', 'impersonation', language],
    queryFn: () => loadImpersonation(language),
    staleTime: Infinity,
  })
}
