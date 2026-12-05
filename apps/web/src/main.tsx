import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n'
import './fonts.css'
import './index.css'
import { App } from './App'
import { MOCKS_ENABLED } from './config/demo'
import { applyTheme } from './lib/theme'
import { usePrefsStore } from './store/prefs'

// Apply the saved theme before the first paint so a dark-mode user never sees a light flash.
applyTheme(usePrefsStore.getState().theme)

/**
 * Phase 1 runs against a mock API (MSW) until the real backend exists.
 * The worker must be ready before the first request, so it starts before React.
 */
async function enableMocks() {
  if (!MOCKS_ENABLED) return
  const { worker } = await import('./mocks/browser')
  await worker.start({
    onUnhandledFrame: 'bypass',
    quiet: true,
    // In production demo builds the PWA service worker already owns scope "/" and imports MSW itself.
    serviceWorker: { url: import.meta.env.PROD ? '/sw.js' : '/mockServiceWorker.js' },
  })
}

void enableMocks().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
