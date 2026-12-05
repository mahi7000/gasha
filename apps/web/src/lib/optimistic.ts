import type { QueryClient, QueryKey } from '@tanstack/react-query'

/**
 * Options for useMutation that update the cache straight away, roll back if the
 * request fails, and refetch when it settles (plan 2.1.3: checklist toggles,
 * lesson progress). `apply` receives the cached value and the mutation variables.
 *
 *   useMutation({ mutationFn, ...optimistic(queryClient, ['checkup'], (old, vars) => ...) })
 */
export function optimistic<TCache, TVars>(
  client: QueryClient,
  key: QueryKey,
  apply: (cache: TCache | undefined, variables: TVars) => TCache | undefined,
) {
  return {
    onMutate: async (variables: TVars) => {
      await client.cancelQueries({ queryKey: key })
      const previous = client.getQueryData<TCache>(key)
      client.setQueryData<TCache>(key, (old) => apply(old, variables))
      return { previous }
    },
    onError: (
      _error: unknown,
      _variables: TVars,
      context: { previous: TCache | undefined } | undefined,
    ) => {
      client.setQueryData<TCache>(key, context?.previous)
    },
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  }
}
