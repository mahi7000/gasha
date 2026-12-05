import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { api } from '@/lib/api/client'

const sessionsSchema = z.array(
  z.object({
    id: z.string(),
    /** For example "Chrome on Windows". Words from the device, not translated. */
    device: z.string(),
    lastActive: z.string(),
    current: z.boolean(),
  }),
)
const okSchema = z.object({ ok: z.literal(true) })

export const sessionKeys = { all: ['settings', 'sessions'] as const }

export const sessionsApi = {
  list: () => api('/sessions', { schema: sessionsSchema }),
  revoke: (id: string) =>
    api(`/sessions/${encodeURIComponent(id)}`, { method: 'DELETE', schema: okSchema }),
  revokeAll: () => api('/sessions', { method: 'DELETE', schema: okSchema }),
}

/** Where the account is signed in, and a way to end any of those (FR-AUTH-07). */
export const useSessions = () => useQuery({ queryKey: sessionKeys.all, queryFn: sessionsApi.list })

export function useRevokeSession() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: sessionsApi.revoke,
    onSuccess: () => client.invalidateQueries({ queryKey: sessionKeys.all }),
  })
}

export const useRevokeAllSessions = () => useMutation({ mutationFn: sessionsApi.revokeAll })
