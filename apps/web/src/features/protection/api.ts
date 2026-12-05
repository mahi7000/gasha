import { api } from '@/lib/api/client'
import { checkupSchema, linkVerdictSchema } from './schemas'

export const protectionApi = {
  getCheckup: () => api('/checkup', { schema: checkupSchema }),

  setItem: (itemId: string, done: boolean) =>
    api(`/checkup/${encodeURIComponent(itemId)}`, {
      method: 'PUT',
      body: { done },
      schema: checkupSchema,
    }),

  /** The link is sent to the checker and is not stored. */
  checkLink: (url: string) =>
    api('/ai/check-link', { method: 'POST', body: { url }, schema: linkVerdictSchema }),
}
