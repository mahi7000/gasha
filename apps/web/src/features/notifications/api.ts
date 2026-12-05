import { z } from 'zod'
import { api } from '@/lib/api/client'
import { notificationListSchema, preferencesSchema } from './schemas'
import type { NotificationPreferences } from './schemas'

const okSchema = z.object({ ok: z.literal(true) })

export const notificationsApi = {
  list: () => api('/notifications', { schema: notificationListSchema }),

  markRead: (id: string) =>
    api(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST', schema: okSchema }),

  markAllRead: () => api('/notifications/read-all', { method: 'POST', schema: okSchema }),

  preferences: () => api('/notifications/preferences', { schema: preferencesSchema }),

  setPreferences: (preferences: NotificationPreferences) =>
    api('/notifications/preferences', {
      method: 'PUT',
      body: preferences,
      schema: preferencesSchema,
    }),

  /** Hands the browser's push address to the server so it can send updates (FR-NOTIF-01). */
  subscribe: (subscription: PushSubscriptionJSON) =>
    api('/push/subscribe', { method: 'POST', body: subscription, schema: okSchema }),

  unsubscribe: () => api('/push/subscribe', { method: 'DELETE', schema: okSchema }),
}
