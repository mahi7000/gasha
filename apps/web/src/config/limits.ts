const MB = 1024 * 1024

/**
 * Evidence upload limits (FR-REP-03). These are working values for the mock API;
 * the real limits come from the server and must be confirmed in Phase 3.
 */
export const EVIDENCE_LIMITS = {
  perFileBytes: 25 * MB,
  perReportBytes: 100 * MB,
  maxFiles: 20,
} as const

export type EvidenceKind = 'image' | 'video' | 'audio' | 'pdf' | 'text'

/** Value for <input accept>: screenshots, screen recordings, audio, PDF and text. */
export const EVIDENCE_ACCEPT = 'image/*,video/*,audio/*,application/pdf,text/plain'

/** Longest side of an image after on-device compression, and its JPEG quality (plan 2.3.2). */
export const IMAGE_COMPRESSION = { maxDimension: 1600, quality: 0.8 } as const

/** Pasted text limit for AI Check (FR-AI-01). */
export const AI_TEXT_LIMIT = 5000
