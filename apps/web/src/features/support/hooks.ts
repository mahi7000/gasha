import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { supportApi } from './api'
import type { SupportFilters } from './schemas'

export const supportKeys = {
  all: ['support'] as const,
  list: (filters: SupportFilters) => ['support', 'organisations', filters] as const,
  detail: (id: string) => ['support', 'organisation', id] as const,
}

/** The filters are part of the query key, so each combination is cached on its own (plan 2.7.2). */
export const useOrganisations = (filters: SupportFilters) =>
  useQuery({
    queryKey: supportKeys.list(filters),
    queryFn: () => supportApi.list(filters),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  })

export const useOrganisation = (id: string) =>
  useQuery({
    queryKey: supportKeys.detail(id),
    queryFn: () => supportApi.get(id),
    staleTime: 5 * 60_000,
  })

export const useTriage = () => useMutation({ mutationFn: supportApi.triage })
