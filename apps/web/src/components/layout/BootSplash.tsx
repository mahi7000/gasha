import { BRAND_NAME } from '@/config/brand'
import { Logo } from './Logo'

/** Shown while the session and app-lock state load. The only gradient surface on screen. */
export function BootSplash() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="gradient-hero flex min-h-dvh flex-col items-center justify-center gap-4 text-ink"
    >
      <Logo size={112} />
      <p className="font-display text-display">{BRAND_NAME}</p>
    </div>
  )
}
