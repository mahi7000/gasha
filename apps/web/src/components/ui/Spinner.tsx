import { LoaderCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Small spinner for buttons only. Content areas use Skeleton (guide 6.8). */
export function Spinner({ className }: { className?: string }) {
  return (
    <LoaderCircle
      width={20}
      height={20}
      strokeWidth={1.75}
      aria-hidden="true"
      className={cn('shrink-0 motion-safe:animate-spin', className)}
    />
  )
}
