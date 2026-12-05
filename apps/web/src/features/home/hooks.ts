import { useQuery } from '@tanstack/react-query'
import { usePrefsStore } from '@/store/prefs'
import { homeApi } from './api'

/**
 * Query keys are arrays shaped like ['module', id?, filters?], so one
 * invalidateQueries({ queryKey: ['reports'] }) refreshes a whole module.
 */
export const homeKeys = {
  all: ['home'] as const,
}

export function useHome() {
  const tipFrequency = usePrefsStore((state) => state.tipFrequency)
  return useQuery({
    queryKey: [...homeKeys.all, tipFrequency],
    queryFn: () => homeApi.get(tipFrequency),
  })
}
