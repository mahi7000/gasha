import { createBrowserRouter, Navigate } from 'react-router'
import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { RootLayout } from '@/components/layout/RootLayout'
import { RouteError } from '@/components/layout/RouteError'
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

/** A built screen: lazy page plus the same title and flags a placeholder would have. */
function screen(
  path: string,
  titleKey: ScreenKey,
  load: () => Promise<{ default: React.ComponentType }>,
  flags: Omit<RouteHandle, 'titleKey'> = {},
): RouteObject {
  return { path, handle: { titleKey, ...flags } satisfies RouteHandle, ...page(load) }
}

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
    errorElement: <RouteError />,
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
                screen('ai-check', 'aiCheck', () => import('@/pages/aiCheck/AiCheck'), {
                  sensitive: true,
                }),
                screen(
                  'protection/link-check',
                  'linkCheck',
                  () => import('@/pages/protection/LinkCheck'),
                  {
                    sensitive: true,
                    back: true,
                  },
                ),
                screen(
                  'protection/password',
                  'passwordHelper',
                  () => import('@/pages/protection/PasswordHelper'),
                  { sensitive: true, back: true },
                ),
                screen('reports', 'reports', () => import('@/pages/reports/Reports'), {
                  sensitive: true,
                }),
                screen('reports/new', 'reportNew', () => import('@/pages/reports/NewReport'), {
                  sensitive: true,
                  back: true,
                }),
                screen(
                  'reports/:id',
                  'reportDetail',
                  () => import('@/pages/reports/ReportDetail'),
                  { sensitive: true, back: true },
                ),
                screen(
                  'reports/:id/export',
                  'reportExport',
                  () => import('@/pages/reports/ReportExport'),
                  {
                    sensitive: true,
                    back: true,
                  },
                ),
                screen('vault', 'vault', () => import('@/pages/vault/Vault'), {
                  sensitive: true,
                  back: true,
                }),
                // The timeline lives inside each report now; the old address leads to the list.
                { path: 'timeline', element: <Navigate to="/reports" replace /> },
                { path: 'share', element: <Navigate to="/reports" replace /> },
                screen('routing', 'routing', () => import('@/pages/reports/Routing'), {
                  back: true,
                }),
                screen(
                  'settings/trusted-contacts',
                  'trustedContacts',
                  () => import('@/pages/settings/TrustedContacts'),
                  {
                    sensitive: true,
                    back: true,
                  },
                ),
                screen('settings/data', 'data', () => import('@/pages/settings/MyData'), {
                  sensitive: true,
                  back: true,
                }),
              ),
              screen('protection', 'protection', () => import('@/pages/protection/ProtectionHub')),
              screen('protection/checkup', 'checkup', () => import('@/pages/protection/Checkup'), {
                back: true,
              }),
              screen(
                'protection/impersonation',
                'impersonation',
                () => import('@/pages/protection/Impersonation'),
                { back: true },
              ),
              soon('dimtsachin', 'dimtsachin'),
              soon('dimtsachin/petitions', 'petitions', { back: true }),
              soon('dimtsachin/petitions/:id', 'petition', { back: true }),
              soon('dimtsachin/campaigns/new', 'newCampaign', { back: true }),
              soon('dimtsachin/mine', 'myCampaigns', { back: true }),
              soon('dimtsachin/:id', 'campaign', { back: true }),
              screen('support', 'support', () => import('@/pages/support/Support')),
              screen(
                'support/help-me-choose',
                'helpMe',
                () => import('@/pages/support/HelpMeChoose'),
                { back: true },
              ),
              screen(
                'support/:id',
                'organization',
                () => import('@/pages/support/OrganisationDetail'),
                { back: true },
              ),
              screen('learn', 'learn', () => import('@/pages/learn/Learn')),
              screen(
                'learn/:category',
                'learnCategory',
                () => import('@/pages/learn/LearnCategory'),
                { back: true },
              ),
              screen('learn/:category/:lesson', 'lesson', () => import('@/pages/learn/Lesson'), {
                back: true,
              }),
              {
                path: 'settings',
                handle: { titleKey: 'settings' } satisfies RouteHandle,
                ...page(() => import('@/pages/settings/Settings')),
              },
              screen(
                'settings/security',
                'security',
                () => import('@/pages/settings/SecuritySettings'),
                { back: true },
              ),
              screen(
                'settings/privacy',
                'privacy',
                () => import('@/pages/settings/PrivacySettings'),
                { back: true },
              ),
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
