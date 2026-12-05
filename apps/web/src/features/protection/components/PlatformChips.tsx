import { Chip } from '@/components/ui/Chip'
import { PLATFORMS, PLATFORM_NAMES } from '../catalog'
import type { PlatformId } from '../catalog'

interface PlatformChipsProps {
  label: string
  value: PlatformId
  onChange: (platform: PlatformId) => void
  /** Optional suffix per platform, for example "3/8". */
  suffix?: (platform: PlatformId) => string
}

/** One row of chips that scrolls sideways on a narrow phone. */
export function PlatformChips({ label, value, onChange, suffix }: PlatformChipsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
    >
      {PLATFORMS.map((platform) => (
        <Chip
          key={platform}
          selected={value === platform}
          onClick={() => onChange(platform)}
          className="shrink-0"
        >
          {PLATFORM_NAMES[platform]}
          {suffix ? <span className="tabular text-small">{suffix(platform)}</span> : null}
        </Chip>
      ))}
    </div>
  )
}
