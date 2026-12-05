import { createBrowserRouter, Navigate } from 'react-router'
import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { RootLayout } from '@/components/layout/RootLayout'
import { SensitiveLayout } from '@/components/layout/SensitiveLayout'
import { ComingSoon } from '@/pages/ComingSoon'
import { PublicOnly, RequireAuth } from '@/routes/guards'
import type { RouteHandle, ScreenKey } from '@/routes/handle'

/** Screens built in later phases: the route, tab and title already work. */
function soon(
  path: string,
  titleKey: ScreenKey,
  flags: Omit<RouteHandle, 'titleKey'> = {},
): RouteObject {
  return { path, element: <ComingSoon />, handle: { titleKey, ...flags } satisfies RouteHandle }
}

const page = (
  load: () => Promise<{ default: React.ComponentType }>,
): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await load()).default }),
})

/** Private screens: Quick Exit chip, Escape-twice and shake triggers. */
const sensitive = (...routes: RouteObject[]): RouteObject => ({
  element: <SensitiveLayout />,
  children: routes,
})

export const router = createBrowserRouter([
  // Quick Exit lands here with a full reload, so it sits outside the root layout:
  // no session check, no splash, no lock screen, no branding.
  {
    path: '/neutral',
    lazy: async () => ({ Component: (await import('@/pages/neutral/Neutral')).Neutral }),
  },
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/welcome', ...page(() => import('@/pages/auth/Welcome')) },
              { path: '/language', ...page(() => import('@/pages/auth/Language')) },
              { path: '/install', ...page(() => import('@/pages/auth/Install')) },
              { path: '/onboarding', ...page(() => import('@/pages/auth/Onboarding')) },
              { path: '/login', ...page(() => import('@/pages/auth/Login')) },
            ],
          },
        ],
      },
      // The code screen sends users on after signing in, so it is not behind PublicOnly.
      {
        element: <AuthLayout />,
        children: [{ path: '/otp', ...page(() => import('@/pages/auth/Otp')) }],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/alias', ...page(() => import('@/pages/auth/Alias')) },
              { path: '/app-lock', ...page(() => import('@/pages/auth/AppLockSetup')) },
            ],
          },
          {
            element: <AppLayout />,
            children: [
              {
                index: true,
                handle: { titleKey: 'home', hideTitle: true } satisfies RouteHandle,
                ...page(() => import('@/pages/home/Home')),
              },
              sensitive(
                soon('ai-check', 'aiCheck', { sensitive: true }),
                soon('protection/link-check', 'linkCheck', { sensitive: true, back: true }),
                soon('reports', 'reports', { sensitive: true }),
                soon('reports/new', 'reportNew', { sensitive: true, back: true }),
                soon('reports/:id', 'reportDetail', { sensitive: true, back: true }),
                soon('vault', 'vault', { sensitive: true, back: true }),
                soon('timeline', 'timeline', { sensitive: true, back: true }),
                soon('share', 'share', { sensitive: true, back: true }),
                soon('routing', 'routing', { sensitive: true, back: true }),
                soon('settings/trusted-contacts', 'trustedContacts', {
                  sensitive: true,
                  back: true,
                }),
                soon('settings/data', 'data', { sensitive: true, back: true }),
              ),
              soon('protection', 'protection'),
              soon('protection/checkup', 'checkup', { back: true }),
              soon('protection/impersonation', 'impersonation', { back: true }),
              soon('dimtsachin', 'dimtsachin'),
              soon('dimtsachin/petitions', 'petitions', { back: true }),
              soon('dimtsachin/petitions/:id', 'petition', { back: true }),
              soon('dimtsachin/campaigns/new', 'newCampaign', { back: true }),
              soon('dimtsachin/mine', 'myCampaigns', { back: true }),
              soon('dimtsachin/:id', 'campaign', { back: true }),
              soon('support', 'support'),
              soon('support/help-me-choose', 'helpMe', { back: true }),
              soon('support/:id', 'organization', { back: true }),
              soon('learn', 'learn'),
              soon('learn/:category', 'learnCategory', { back: true }),
              soon('learn/:category/:lesson', 'lesson', { back: true }),
              soon('settings', 'settings'),
              soon('settings/security', 'security', { back: true }),
              soon('settings/privacy', 'privacy', { back: true }),
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
