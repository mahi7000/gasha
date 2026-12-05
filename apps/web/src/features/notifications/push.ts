import { isIos, isStandalone } from '@/hooks/useInstallPrompt'
import { notificationsApi } from './api'

/** The public half of the server's push key. Without it, this build cannot subscribe. */
const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

export type PushState =
  | 'unsupported' // the browser or this build cannot do push
  | 'ios-browser' // iPhone in a browser tab: push only works once installed (iOS 16.4+)
  | 'no-key' // no server key configured, so a demo build
  | 'denied' // the person said no in the browser
  | 'off' // can be turned on
  | 'on'

/** The app's own worker (sw.js), as opposed to the mock-API worker used in development. */
async function appWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null
  const registration = await navigator.serviceWorker.getRegistration()
  return registration?.active?.scriptURL.endsWith('/sw.js') ? registration : null
}

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = base64
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const raw = atob(padded)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}

export async function getPushState(): Promise<PushState> {
  if (isIos() && !isStandalone()) return 'ios-browser'
  if (typeof Notification === 'undefined' || !('PushManager' in window)) return 'unsupported'
  const registration = await appWorker()
  if (!registration) return 'unsupported'
  if (!VAPID_PUBLIC_KEY) return 'no-key'
  if (Notification.permission === 'denied') return 'denied'
  return (await registration.pushManager.getSubscription()) ? 'on' : 'off'
}

/** Call only from a tap, after the person has read why (plan 3.7.1). */
export async function enablePush(): Promise<PushState> {
  const registration = await appWorker()
  if (!registration || !VAPID_PUBLIC_KEY) return getPushState()
  if ((await Notification.requestPermission()) !== 'granted') return getPushState()
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyBytes(VAPID_PUBLIC_KEY),
  })
  await notificationsApi.subscribe(subscription.toJSON())
  return 'on'
}

export async function disablePush(): Promise<PushState> {
  const registration = await appWorker()
  const subscription = await registration?.pushManager.getSubscription()
  await subscription?.unsubscribe()
  await notificationsApi.unsubscribe()
  return getPushState()
}
