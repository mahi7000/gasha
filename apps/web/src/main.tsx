import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n'
import './fonts.css'
import './index.css'
import { App } from './App'
import { MOCKS_ENABLED } from './config/demo'
import { API_BASE_URL } from './lib/api/client'
import { applyTheme } from './lib/theme'
import { usePrefsStore } from './store/prefs'

// Apply the saved theme before the first paint so a dark-mode user never sees a light flash.
applyTheme(usePrefsStore.getState().theme)

/** The demo's own answer to "is the mock server really answering?" (see mocks/handlers.ts). */
async function mocksAreAnswering(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/_mock`, { cache: 'no-store' })
    return response.ok && ((await response.json()) as { ok?: boolean }).ok === true
  } catch {
    return false
  }
}

/**
 * Starts the mock API (MSW) while there is no real backend. It must be ready before the first
 * request, so it runs before React. A browser that kept an older service worker from a previous
 * build can leave the mock silently switched off, which shows up as 404 errors on every screen.
 * So we check that it really answers, and if not, clear the old workers and caches and reload once.
 */
async function enableMocks() {
  if (!MOCKS_ENABLED) return true
  const { worker } = await import('./mocks/browser')
  try {
    await worker.start({
      onUnhandledFrame: 'bypass',
      quiet: true,
      // In production demo builds the PWA service worker already owns scope "/" and imports MSW itself.
      serviceWorker: { url: import.meta.env.PROD ? '/sw.js' : '/mockServiceWorker.js' },
    })
  } catch {
    // Could not register the worker. The check below decides what to do, and the app still opens.
  }
  if (await mocksAreAnswering()) {
    sessionStorage.removeItem('gasha.mockRepair')
    return true
  }
  // Only try the repair once, so a real fault can never cause a reload loop.
  if (sessionStorage.getItem('gasha.mockRepair')) return true
  sessionStorage.setItem('gasha.mockRepair', '1')
  const registrations = await navigator.serviceWorker.getRegistrations()
  await Promise.all(registrations.map((registration) => registration.unregister()))
  await Promise.all((await caches.keys()).map((name) => caches.delete(name)))
  window.location.reload()
  return false
}

void enableMocks().then((ready) => {
  if (!ready) return // the page is reloading to repair itself
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
