import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Report } from './schemas'
import type { ReportStatus } from './options'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui/Toast'
import { reportsApi } from './api'
import { deleteDraft, listDrafts } from './drafts'
import { flushQueued } from './queue'

export const reportKeys = {
  all: ['reports'] as const,
  list: ['reports', 'list'] as const,
  drafts: ['reports', 'drafts'] as const,
  detail: (id: string) => ['reports', id] as const,
}

export const useReports = () => useQuery({ queryKey: reportKeys.list, queryFn: reportsApi.list })

export const useReport = (id: string) =>
  useQuery({ queryKey: reportKeys.detail(id), queryFn: () => reportsApi.get(id) })

/** Unfinished drafts on this device. Read from IndexedDB, so no network is involved. */
export const useReportDrafts = () =>
  useQuery({ queryKey: reportKeys.drafts, queryFn: listDrafts, staleTime: 0, gcTime: 0 })

export function useDeleteDraft() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: deleteDraft,
    onSuccess: () => client.invalidateQueries({ queryKey: reportKeys.drafts }),
  })
}

/**
 * Sends reports that were submitted offline as soon as a connection is back (and once at
 * start-up). Mount once in the signed-in layout.
 */
export function useQueuedReportFlush() {
  const { t } = useTranslation()
  const client = useQueryClient()
  useEffect(() => {
    let running = false
    const run = async () => {
      if (running || !navigator.onLine) return
      running = true
      try {
        const sent = await flushQueued()
        if (sent.length > 0) {
          toast.success(t('reports.queue.sent', { count: sent.length }))
          await client.invalidateQueries({ queryKey: reportKeys.all })
        }
      } finally {
        running = false
      }
    }
    void run()
    window.addEventListener('online', run)
    return () => window.removeEventListener('online', run)
  }, [client, t])
}

/** Applies a change to one report and puts the server's answer straight into the cache. */
function useReportChange<T>(id: string, run: (variables: T) => Promise<Report>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: run,
    onSuccess: async (report) => {
      client.setQueryData(reportKeys.detail(id), report)
      await client.invalidateQueries({ queryKey: reportKeys.list })
    },
  })
}

export const useSetStatus = (id: string) =>
  useReportChange<ReportStatus>(id, (status) => reportsApi.patch(id, { status }))

export const useSetAnonymous = (id: string) =>
  useReportChange<boolean>(id, (anonymous) => reportsApi.patch(id, { anonymous }))

export const useShareReport = (id: string) =>
  useReportChange<string>(id, (orgId) => reportsApi.share(id, orgId))

export const useRevokeShare = (id: string) =>
  useReportChange<string>(id, (orgId) => reportsApi.revoke(id, orgId))

export function useDeleteReport() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: reportsApi.remove,
    onSuccess: () =>
      client
        .invalidateQueries({ queryKey: ['reports'] })
        .then(() => client.invalidateQueries({ queryKey: ['evidence'] })),
  })
}

export const usePartners = () =>
  useQuery({
    queryKey: ['reports', 'partners'],
    queryFn: reportsApi.partners,
    staleTime: 5 * 60_000,
  })

export const useRouting = (incidentType: string) =>
  useQuery({
    queryKey: ['reports', 'routing', incidentType],
    queryFn: () => reportsApi.routing(incidentType),
    staleTime: 5 * 60_000,
  })
