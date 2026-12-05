/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core'
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope

// Demo builds run on a mock API (MSW). MSW normally registers its own worker on scope "/",
// which would replace this one, so it is loaded into this worker instead.
if (import.meta.env.VITE_USE_MOCKS === 'true') {
  importScripts('/mockServiceWorker.js')
}

// App shell: everything the build emitted, so GASHA opens with no connection (NFR-OFFLINE).
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Deep links such as /reports open the shell and let the router take over.
// API calls and the mock worker script are never answered with index.html.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/^\/v1\//, /^\/mockServiceWorker\.js$/],
  }),
)

// The new version waits until the person taps "Update" in the banner (guide 6.11).
self.addEventListener('message', (event) => {
  if ((event.data as { type?: string } | null)?.type === 'SKIP_WAITING') void self.skipWaiting()
})

// Push (FR-NOTIF-01): the message body is ALWAYS the same generic line. Whatever the server sends is
// ignored, so a lock-screen glance can never show anything about a report or a campaign.
self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('Update', {
      body: 'You have an update · አዲስ መረጃ አለ',
      icon: '/pwa-192x192.png',
      badge: '/favicon-32.png',
      tag: 'update',
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow('/notifications'))
})

clientsClaim()
