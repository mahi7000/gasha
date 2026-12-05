import { useMatches } from 'react-router'
import type { RouteHandle } from './handle'

/** The handle of the deepest matched route that defines one. */
export function useRouteHandle(): RouteHandle {
  const matches = useMatches()
  for (let index = matches.length - 1; index >= 0; index--) {
    const handle = matches[index]?.handle
    if (handle) return handle as RouteHandle
  }
  return {}
}
