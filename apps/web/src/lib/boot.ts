import { bootstrapSession } from '@/lib/auth'
import { useAppLockStore } from '@/store/appLock'

let started: Promise<void> | null = null

/** Runs once per page load: restore the session and read the PIN record. */
export function boot(): Promise<void> {
  started ??= Promise.all([bootstrapSession(), useAppLockStore.getState().init()]).then(
    () => undefined,
  )
  return started
}
