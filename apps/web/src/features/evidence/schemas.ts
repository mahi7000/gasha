import { z } from 'zod'

export const EVIDENCE_KINDS = ['image', 'video', 'audio', 'pdf', 'text'] as const

export const evidenceItemSchema = z.object({
  id: z.string(),
  reportId: z.string(),
  name: z.string(),
  kind: z.enum(EVIDENCE_KINDS),
  mime: z.string(),
  size: z.number(),
  /** Computed on the device before upload, and checked again by the server (FR-REP-05). */
  sha256: z.string(),
  uploadedAt: z.string(),
  /** The file's own "last modified" time, kept as original metadata. */
  originalModified: z.string().nullable(),
})
export type EvidenceItem = z.infer<typeof evidenceItemSchema>

export const evidenceListSchema = z.array(evidenceItemSchema)

/** The server's answer to "I want to upload this file": where to send it. */
export const uploadTicketSchema = z.object({ id: z.string(), uploadUrl: z.string() })

/** A link that works for a few minutes. It is never cached or stored (FR-REP-04). */
export const signedUrlSchema = z.object({ url: z.string(), expiresAt: z.string() })

export interface EvidenceMeta {
  name: string
  mime: string
  size: number
  kind: (typeof EVIDENCE_KINDS)[number]
  sha256: string
  originalModified: string | null
}
