import { cn } from '@/utils/cn'

/** The emblem is circular on a white square, so a circle crop works on any background. */
export function Logo({ size = 96, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/logo.webp"
      alt=""
      width={size}
      height={size}
      className={cn('shrink-0 rounded-full', className)}
    />
  )
}
