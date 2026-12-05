import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { optimistic } from '@/lib/optimistic'
import { notificationsApi } from './api'
import type { AppNotification, NotificationPreferences } from './schemas'

export const notificationKeys = {
  all: ['notifications'] as const,
  list: ['notifications', 'list'] as const,
  preferences: ['notifications', 'preferences'] as const,
}

/** Checked every 30 seconds while the app is open, so the bell stays current. */
export const useNotifications = () =>
  useQuery({
    queryKey: notificationKeys.list,
    queryFn: notificationsApi.list,
    refetchInterval: 30_000,
  })

export const useUnreadCount = () =>
  useQuery({
    queryKey: notificationKeys.list,
    queryFn: notificationsApi.list,
    refetchInterval: 30_000,
    select: (items) => items.filter((item) => item.readAt === null).length,
  })

export function useMarkRead() {
  const client = useQueryClient()
  const update = optimistic<AppNotification[], string>(client, notificationKeys.list, (cache, id) =>
    cache?.map((item) => (item.id === id ? { ...item, readAt: new Date().toISOString() } : item)),
  )
  return useMutation({ mutationFn: notificationsApi.markRead, ...update })
}

export function useMarkAllRead() {
  const client = useQueryClient()
  const update = optimistic<AppNotification[], void>(client, notificationKeys.list, (cache) =>
    cache?.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })),
  )
  return useMutation({ mutationFn: notificationsApi.markAllRead, ...update })
}

export const usePreferences = () =>
  useQuery({ queryKey: notificationKeys.preferences, queryFn: notificationsApi.preferences })

export function useSetPreferences() {
  const client = useQueryClient()
  const update = optimistic<NotificationPreferences, NotificationPreferences>(
    client,
    notificationKeys.preferences,
    (_cache, next) => next,
  )
  return useMutation({ mutationFn: notificationsApi.setPreferences, ...update })
}
