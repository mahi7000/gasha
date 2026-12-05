import { QueryClient } from '@tanstack/react-query'

/** Shared instance so Quick Exit can clear the cache from outside React. */
export const queryClient = new QueryClient({
  defaultOptions: {
    // By default the library pauses requests while the browser is offline, which would leave a
    // spinner running forever. Run them anyway: they fail at once with a "no connection" error,
    // and code that works offline (drafts, the send queue) is never held up.
    mutations: { networkMode: 'always' },
    queries: {
      networkMode: 'offlineFirst',
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = (error as { status?: number }).status ?? 0
        return status === 0 || status >= 500 ? failureCount < 1 : false
      },
    },
  },
})
