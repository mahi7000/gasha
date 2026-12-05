import { api } from '@/lib/api/client'
import { organisationListSchema, organisationSchema, triageSchema } from './schemas'
import type { SupportFilters, TriageAnswers } from './schemas'

export const supportApi = {
  /** Search and filters run on the server, so the same call works offline from a cached answer. */
  list: (filters: SupportFilters) => {
    const query = new URLSearchParams()
    if (filters.q.trim()) query.set('q', filters.q.trim())
    if (filters.need) query.set('need', filters.need)
    if (filters.city) query.set('city', filters.city)
    if (filters.language) query.set('language', filters.language)
    const suffix = query.toString()
    return api(`/support/organisations${suffix ? `?${suffix}` : ''}`, {
      schema: organisationListSchema,
    })
  },

  get: (id: string) =>
    api(`/support/organisations/${encodeURIComponent(id)}`, { schema: organisationSchema }),

  triage: (answers: TriageAnswers) =>
    api('/support/triage', { method: 'POST', body: answers, schema: triageSchema }),
}
