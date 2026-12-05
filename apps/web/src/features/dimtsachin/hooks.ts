import { useEffect, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { API_BASE_URL } from '@/lib/api/client'
import { optimistic } from '@/lib/optimistic'
import { useSessionStore } from '@/store/session'
import { dimtsachinApi } from './api'
import type { Category, Sort } from './constants'
import type { Campaign, Petition } from './schemas'

/** Query keys start with ['dimtsachin', ...], so one invalidate refreshes the whole module. */
export const dimKeys = {
  all: ['dimtsachin'] as const,
  feed: (category: Category | '', sort: Sort) => ['dimtsachin', 'feed', category, sort] as const,
  feedAll: ['dimtsachin', 'feed'] as const,
  detail: (id: string) => ['dimtsachin', 'campaign', id] as const,
  mine: ['dimtsachin', 'mine'] as const,
  petitions: ['dimtsachin', 'petitions'] as const,
  petition: (id: string) => ['dimtsachin', 'petition', id] as const,
}

/** The feed, one page at a time, with a cursor from the server (plan 3.1.2). */
export const useCampaignFeed = (category: Category | '', sort: Sort) =>
  useInfiniteQuery({
    queryKey: dimKeys.feed(category, sort),
    queryFn: ({ pageParam }) => dimtsachinApi.feed({ category, sort, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  })

export type LiveMode = 'connecting' | 'live' | 'polling'

/**
 * One campaign, with its vote total kept current (FR-DIM-07). It listens to the server's
 * live stream; if that fails it retries with growing waits, and after a few tries falls
 * back to asking every 15 seconds. It stops while the page is hidden to save battery and data.
 */
export function useCampaignLive(id: string) {
  const client = useQueryClient()
  const userId = useSessionStore((state) => state.user?.id)
  const [mode, setMode] = useState<LiveMode>('connecting')

  const query = useQuery({
    queryKey: dimKeys.detail(id),
    queryFn: () => dimtsachinApi.get(id),
    refetchInterval: mode === 'polling' ? 15_000 : false,
  })

  useEffect(() => {
    let source: EventSource | null = null
    let timer: number | undefined
    let failures = 0
    let stopped = false

    const close = () => {
      source?.close()
      source = null
      window.clearTimeout(timer)
    }
    const open = () => {
      if (stopped || document.visibilityState === 'hidden') return
      // The mock identifies the person in the address; the real server uses a short-lived ticket.
      source = new EventSource(
        `${API_BASE_URL}/campaigns/${encodeURIComponent(id)}/stream?u=${userId ?? ''}`,
      )
      source.onopen = () => {
        failures = 0
        setMode('live')
      }
      source.onmessage = (event) => {
        const { count } = JSON.parse(event.data as string) as { count: number }
        client.setQueryData<Campaign>(dimKeys.detail(id), (old) =>
          old ? { ...old, voteCount: count } : old,
        )
      }
      source.onerror = () => {
        close()
        failures += 1
        if (failures >= 3) setMode('polling')
        timer = window.setTimeout(open, Math.min(30_000, 1000 * 2 ** failures))
      }
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') close()
      else {
        failures = 0
        open()
        void client.invalidateQueries({ queryKey: dimKeys.detail(id) })
      }
    }

    open()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stopped = true
      close()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [client, id, userId])

  return { ...query, mode }
}

/**
 * Stand with her: a toggle that changes at once and rolls back if the request fails
 * (plan 3.2.3). Each tap carries its own key, so a retried request counts once.
 */
export function useVote(id: string) {
  const client = useQueryClient()
  const update = optimistic<Campaign, { voted: boolean; key: string }>(
    client,
    dimKeys.detail(id),
    (cache, { voted }) =>
      cache
        ? { ...cache, myVote: voted, voteCount: Math.max(0, cache.voteCount + (voted ? 1 : -1)) }
        : cache,
  )
  return useMutation({
    mutationFn: ({ voted, key }: { voted: boolean; key: string }) =>
      dimtsachinApi.vote(id, voted, key),
    ...update,
    onSettled: () => {
      void update.onSettled()
      void client.invalidateQueries({ queryKey: dimKeys.feedAll })
    },
  })
}

export const useFlag = (id: string) =>
  useMutation({
    mutationFn: (reason: Parameters<typeof dimtsachinApi.flag>[1]) =>
      dimtsachinApi.flag(id, reason),
  })

export const useMyCampaigns = () =>
  useQuery({ queryKey: dimKeys.mine, queryFn: dimtsachinApi.mine })

export function useWithdraw() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: dimtsachinApi.withdraw,
    onSuccess: () => client.invalidateQueries({ queryKey: dimKeys.all }),
  })
}

/** Demo only: the stand-in moderator. */
export function useDemoDecision() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: 'approve' | 'changes' | 'reject' }) =>
      dimtsachinApi.demoDecision(id, decision),
    onSuccess: () => client.invalidateQueries(),
  })
}

export const usePetitions = () =>
  useQuery({ queryKey: dimKeys.petitions, queryFn: dimtsachinApi.petitions })

export const usePetition = (id: string) =>
  useQuery({ queryKey: dimKeys.petition(id), queryFn: () => dimtsachinApi.petition(id) })

/** Sign or take the signature back: instant, with rollback, and retry-safe (FR-DIM-08). */
export function useSign(id: string) {
  const client = useQueryClient()
  const update = optimistic<Petition, { signed: boolean; key: string }>(
    client,
    dimKeys.petition(id),
    (cache, { signed }) =>
      cache ? { ...cache, signed, count: Math.max(0, cache.count + (signed ? 1 : -1)) } : cache,
  )
  return useMutation({
    mutationFn: ({ signed, key }: { signed: boolean; key: string }) =>
      dimtsachinApi.sign(id, signed, key),
    ...update,
    onSettled: () => {
      void update.onSettled()
      void client.invalidateQueries({ queryKey: dimKeys.petitions })
    },
  })
}

export const useRewrite = () =>
  useMutation({
    mutationFn: ({ text, language }: { text: string; language: 'am' | 'en' }) =>
      dimtsachinApi.rewrite(text, language),
  })

export const useRedactSuggest = () =>
  useMutation({
    mutationFn: ({ title, body }: { title: string; body: string }) =>
      dimtsachinApi.redactSuggest(title, body),
  })
