import { z } from 'zod'
import { api } from '@/lib/api/client'

const okSchema = z.object({ ok: z.literal(true) })
/** The shape of the data export is the server's business; the app only saves it as a file. */
const exportSchema = z.record(z.string(), z.unknown())

export const accountApi = {
  /** Everything the account holds, as the person's own copy (FR-AUTH-09). */
  exportData: () => api('/me/export', { schema: exportSchema }),

  /** Starts erasure (FR-AUTH-08). The real server keeps a 30-day window before it is final. */
  deleteAccount: () => api('/me', { method: 'DELETE', schema: okSchema }),
}

/** Saves text as a file through the browser, without sending it anywhere. */
export function downloadFile(filename: string, content: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
