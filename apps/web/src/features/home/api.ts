import { api } from '@/lib/api/client'
import { homeSchema } from './schemas'

export type TipFrequency = 'daily' | 'weekly' | 'off'

export const homeApi = {
  get: (tipFrequency: TipFrequency) => api(`/home?freq=${tipFrequency}`, { schema: homeSchema }),
}
