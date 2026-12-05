/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

interface ImportMetaEnv {
  /** Base URL of the Node API. Defaults to "/v1" (same origin / mocked). */
  readonly VITE_API_URL?: string
  /** "true" turns on the mock API (MSW). On in development, off in production. */
  readonly VITE_USE_MOCKS?: string
  /** Public half of the push (VAPID) key. Safe to expose; the private half stays on the server. */
  readonly VITE_VAPID_PUBLIC_KEY?: string
}
