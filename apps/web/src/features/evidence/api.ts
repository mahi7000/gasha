import { z } from 'zod'
import { api, ApiError } from '@/lib/api/client'
import { evidenceListSchema, signedUrlSchema, uploadTicketSchema } from './schemas'
import type { EvidenceMeta } from './schemas'

const enc = encodeURIComponent

export const evidenceApi = {
  /** Everything in the Vault, across all reports. */
  listAll: () => api('/evidence', { schema: evidenceListSchema }),

  listForReport: (reportId: string) =>
    api(`/reports/${enc(reportId)}/evidence`, { schema: evidenceListSchema }),

  /** Step 1 of an upload: say what is coming and get a one-time upload address. */
  requestUpload: (reportId: string, meta: EvidenceMeta) =>
    api(`/reports/${enc(reportId)}/evidence`, {
      method: 'POST',
      body: meta,
      schema: uploadTicketSchema,
    }),

  /** A short-lived address for opening one file. Ask again each time; never keep it. */
  signedUrl: (reportId: string, evidenceId: string) =>
    api(`/reports/${enc(reportId)}/evidence/${enc(evidenceId)}`, { schema: signedUrlSchema }),

  remove: (reportId: string, evidenceId: string) =>
    api(`/reports/${enc(reportId)}/evidence/${enc(evidenceId)}`, {
      method: 'DELETE',
      schema: z.object({ ok: z.literal(true) }),
    }),
}

/**
 * Step 2 of an upload: send the file to the address from step 1 and report progress.
 * fetch cannot report upload progress, so this uses XMLHttpRequest.
 */
export function putWithProgress(
  url: string,
  file: Blob,
  onProgress: (fraction: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('PUT', url)
    request.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress(1)
        resolve()
        return
      }
      let code = 'unknown'
      try {
        code =
          (JSON.parse(request.responseText) as { error?: { code?: string } }).error?.code ?? code
      } catch {
        // not JSON: keep "unknown"
      }
      reject(new ApiError(code, request.status))
    }
    request.onerror = () => reject(new ApiError('network', 0))
    request.send(file)
  })
}
