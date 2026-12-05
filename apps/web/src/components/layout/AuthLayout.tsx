import { Outlet } from 'react-router'

/** Pre-login and set-up screens: no tab bar, no top bar. Each page lays itself out with <AuthPage>. */
export function AuthLayout() {
  return <Outlet />
}
