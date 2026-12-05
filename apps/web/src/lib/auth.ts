import { authApi } from '@/features/auth/api'
import { refreshSession } from '@/lib/api/client'
import { queryClient } from '@/lib/queryClient'
import { wipeLocalData } from '@/lib/storage'
import { useAppLockStore } from '@/store/appLock'
import { useSensitiveStore } from '@/store/sensitive'
import { useSessionStore } from '@/store/session'

/** On launch, try the httpOnly refresh cookie so a reload does not log the user out. */
export async function bootstrapSession(): Promise<void> {
  const ok = await refreshSession()
  if (!ok) useSessionStore.getState().clear()
}

/** Signs out and removes everything stored on this device, including the PIN. */
export async function signOut(): Promise<void> {
  try {
    await authApi.logout()
  } catch {
    // Signing out locally must always work, even when offline.
  }
  useSensitiveStore.getState().wipe()
  queryClient.clear()
  await wipeLocalData()
  await useAppLockStore.getState().disable()
  useSessionStore.getState().clear()
}
