import { useTranslation } from 'react-i18next'
import { guideImages } from '@/config/guideImages.generated'
import { cn } from '@/utils/cn'

interface GuideScreenshotProps {
  /** Platform + screenshot name, e.g. "facebook/twoFactor-3". */
  image: string
  /** Short description of the screen, for the alt text. */
  alt: string
  className?: string
}

/**
 * Optional screenshot beside a guide step. While the file has not been
 * provided, guideImages[image] is null and this renders nothing, so the step
 * simply shows text. Nothing depends on the screenshot being present.
 */
export function GuideScreenshot({ image, alt, className }: GuideScreenshotProps) {
  const { t } = useTranslation()
  const url = guideImages[image]
  if (!url) return null
  return (
    <figure className={cn('my-4', className)}>
      <img
        src={url}
        alt={t('guides.screenshotOf', { screen: alt })}
        loading="lazy"
        decoding="async"
        className="w-full rounded-card border border-line bg-surface"
        width={800}
      />
    </figure>
  )
}
