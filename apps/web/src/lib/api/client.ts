import { z } from 'zod'
import type { ZodType } from 'zod'
import { i18n } from '@/i18n'
import { useSessionStore } from '@/store/session'
import type { User } from '@/store/session'

const BASE_URL = import.meta.env.VITE_API_URL ?? '/v1'

/** Carries the server's machine code. Its message text is never shown to users. */
export class ApiError extends Error {
  readonly code: string
  readonly status: number
  constructor(code: string, status: number) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

const errorEnvelope = z.object({
  error: z.object({ code: z.string(), message: z.string().optional() }),
})

interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Zod schema the response must match. */
  schema: ZodType<T>
  /** Attach the access token. Defaults to true. */
  auth?: boolean
  /** Makes retried votes and signatures safe (NFR-SCAL-01). */
  idempotencyKey?: string
}

const sessionResponse = z.object({
  accessToken: z.string(),
  user: z.object({
    id: z.string(),
    alias: z.string().nullable(),
    avatarKey: z.string().nullable(),
    phoneVerified: z.boolean(),
    language: z.enum(['am', 'en']),
    aiConsent: z.boolean().default(false),
  }),
})

let refreshInFlight: Promise<boolean> | null = null

/** Uses the httpOnly refresh cookie. One refresh at a time, shared by all callers. */
export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) return false
      const parsed = sessionResponse.safeParse(await response.json())
      if (!parsed.success) return false
      useSessionStore
        .getState()
        .setSession(parsed.data.accessToken, parsed.data.user satisfies User)
      return true
    } catch {
      return false
    } finally {
      refreshInFlight = null
    }
  })()
  return refreshInFlight
}

async function send<T>(path: string, options: RequestOptions<T>): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  // Files (a screenshot, a voice note) go as they are; everything else is JSON.
  const blob = options.body instanceof Blob ? options.body : null
  if (blob) headers['Content-Type'] = blob.type || 'application/octet-stream'
  else if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey
  const token = useSessionStore.getState().accessToken
  if (options.auth !== false && token) headers.Authorization = `Bearer ${token}`
  try {
    return await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : (blob ?? JSON.stringify(options.body)),
      credentials: 'include',
    })
  } catch {
    throw new ApiError('network', 0)
  }
}

export async function api<T>(path: string, options: RequestOptions<T>): Promise<T> {
  let response = await send(path, options)

  // Access token expired: refresh once, then retry once (plan 3.9.3).
  if (response.status === 401 && options.auth !== false && (await refreshSession())) {
    response = await send(path, options)
  }

  if (!response.ok) {
    let code = 'unknown'
    try {
      const parsed = errorEnvelope.safeParse(await response.json())
      if (parsed.success) code = parsed.data.error.code
    } catch {
      // Non-JSON error body: keep "unknown".
    }
    if (response.status === 429) code = 'rate_limited'
    throw new ApiError(code, response.status)
  }

  if (response.status === 204) return undefined as T
  const parsed = options.schema.safeParse(await response.json())
  if (!parsed.success) throw new ApiError('bad_response', response.status)
  return parsed.data
}

/** Plain-language message in the current language. Raw server text is never used. */
export function errorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : 'unknown'
  const key = `errors.${code}`
  return i18n.exists(key) ? i18n.t(key as 'errors.unknown') : i18n.t('errors.unknown')
}
