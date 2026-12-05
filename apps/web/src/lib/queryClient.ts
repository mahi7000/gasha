import { QueryClient } from '@tanstack/react-query'

/** Shared instance so Quick Exit can clear the cache from outside React. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = (error as { status?: number }).status ?? 0
        return status === 0 || status >= 500 ? failureCount < 1 : false
      },
    },
  },
})
