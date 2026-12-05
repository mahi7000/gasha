import { useCallback, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { EVIDENCE_LIMITS } from '@/config/limits'
import { ApiError } from '@/lib/api/client'
import { compressImage, evidenceKind, formatBytes, sha256Hex } from '@/lib/files'
import { evidenceApi, putWithProgress } from './api'
import type { EvidenceItem } from './schemas'

export const evidenceKeys = {
  all: ['evidence'] as const,
  vault: ['evidence', 'vault'] as const,
  report: (reportId: string) => ['evidence', 'report', reportId] as const,
}

export const useVaultEvidence = () =>
  useQuery({ queryKey: evidenceKeys.vault, queryFn: evidenceApi.listAll })

export const useReportEvidence = (reportId: string) =>
  useQuery({
    queryKey: evidenceKeys.report(reportId),
    queryFn: () => evidenceApi.listForReport(reportId),
  })

/** Fetches a fresh signed link every time and keeps nothing (plan 2.5.5). */
export const useSignedUrl = (item: EvidenceItem | null) =>
  useQuery({
    queryKey: ['evidence', 'url', item?.id],
    queryFn: () => evidenceApi.signedUrl(item!.reportId, item!.id),
    enabled: item !== null,
    staleTime: 0,
    gcTime: 0,
  })

export function useRemoveEvidence() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ reportId, evidenceId }: { reportId: string; evidenceId: string }) =>
      evidenceApi.remove(reportId, evidenceId),
    onSuccess: () => client.invalidateQueries({ queryKey: evidenceKeys.all }),
  })
}

export interface UploadItem {
  key: string
  name: string
  size: number
  status: 'working' | 'done' | 'error'
  /** 0 to 1 */
  progress: number
  error?: string
  /** Kept so a failed upload can be retried without picking the file again. */
  file: File
}

/**
 * Adds files to a report one after another: check, shrink images, hash, ask for an upload
 * address, send with progress. A failed file can be retried (plan 2.5.4).
 */
export function useEvidenceUploader(reportId: string, existing: readonly EvidenceItem[]) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [items, setItems] = useState<UploadItem[]>([])
  const [rejections, setRejections] = useState<string[]>([])
  const chain = useRef<Promise<void>>(Promise.resolve())

  const patch = useCallback((key: string, change: Partial<UploadItem>) => {
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...change } : item)))
  }, [])

  const upload = useCallback(
    async (item: UploadItem) => {
      patch(item.key, { status: 'working', progress: 0, error: undefined })
      try {
        const kind = evidenceKind(item.file)
        if (!kind) throw new ApiError('unsupported_type', 400)
        const file = kind === 'image' ? await compressImage(item.file) : item.file
        const sha256 = await sha256Hex(file)
        const ticket = await evidenceApi.requestUpload(reportId, {
          name: item.file.name,
          mime: file.type || item.file.type,
          size: file.size,
          kind,
          sha256,
          originalModified: new Date(item.file.lastModified).toISOString(),
        })
        await putWithProgress(ticket.uploadUrl, file, (progress) => patch(item.key, { progress }))
        patch(item.key, { status: 'done', progress: 1 })
        await client.invalidateQueries({ queryKey: ['evidence'] })
      } catch (error) {
        const code = error instanceof ApiError ? error.code : 'unknown'
        patch(item.key, {
          status: 'error',
          error: t(`errors.${code === 'network' || code === 'hash_mismatch' ? code : 'unknown'}`),
        })
      }
    },
    [client, patch, reportId, t],
  )

  const addFiles = useCallback(
    (files: File[]) => {
      const problems: string[] = []
      let bytes = existing.reduce((sum, item) => sum + item.size, 0)
      let count = existing.length
      const accepted: UploadItem[] = []
      for (const file of files) {
        if (!evidenceKind(file)) problems.push(t('evidence.errors.type', { name: file.name }))
        else if (file.size > EVIDENCE_LIMITS.perFileBytes)
          problems.push(
            t('evidence.errors.tooLarge', {
              name: file.name,
              max: formatBytes(EVIDENCE_LIMITS.perFileBytes),
            }),
          )
        else if (count >= EVIDENCE_LIMITS.maxFiles)
          problems.push(t('evidence.errors.tooMany', { max: EVIDENCE_LIMITS.maxFiles }))
        else if (bytes + file.size > EVIDENCE_LIMITS.perReportBytes)
          problems.push(
            t('evidence.errors.reportFull', { max: formatBytes(EVIDENCE_LIMITS.perReportBytes) }),
          )
        else {
          bytes += file.size
          count += 1
          accepted.push({
            key: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            status: 'working',
            progress: 0,
            file,
          })
        }
      }
      setRejections(problems)
      if (accepted.length === 0) return
      setItems((current) => [...current, ...accepted])
      for (const item of accepted) chain.current = chain.current.then(() => upload(item))
    },
    [existing, t, upload],
  )

  const retry = useCallback(
    (key: string) => {
      const item = items.find((entry) => entry.key === key)
      if (item) chain.current = chain.current.then(() => upload(item))
    },
    [items, upload],
  )

  const dismiss = useCallback(
    (key: string) => setItems((current) => current.filter((item) => item.key !== key)),
    [],
  )

  return { items, rejections, addFiles, retry, dismiss }
}
