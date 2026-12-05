import { useEffect } from 'react'
import { Cloud } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const FAVICON =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="9" fill="#f5b942"/></svg>',
  )

const DAYS = [
  { key: 'd1', high: 24, low: 12 },
  { key: 'd2', high: 25, low: 13 },
  { key: 'd3', high: 22, low: 12 },
  { key: 'd4', high: 23, low: 11 },
  { key: 'd5', high: 24, low: 12 },
] as const

/**
 * Where Quick Exit lands: an ordinary weather page with no GASHA branding,
 * so a glance at the screen shows nothing sensitive (FR-SAFE-01).
 */
export function Neutral() {
  const { t } = useTranslation()

  useEffect(() => {
    const previousTitle = document.title
    document.title = t('neutral.pageTitle')
    const icons = Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]'),
    )
    const saved = icons.map((link) => link.href)
    icons.forEach((link) => (link.href = FAVICON))
    return () => {
      document.title = previousTitle
      icons.forEach((link, index) => (link.href = saved[index] ?? link.href))
    }
  }, [t])

  return (
    <main className="min-h-dvh bg-[#e9f2fb] px-5 py-10 text-[#16324f]">
      <div className="mx-auto flex max-w-sm flex-col gap-8">
        <header>
          <h1 className="text-h1">{t('neutral.city')}</h1>
          <p className="text-body">{t('neutral.condition')}</p>
        </header>
        <div className="flex items-center gap-4">
          <Cloud aria-hidden="true" size={64} strokeWidth={1.5} />
          <p className="font-sans text-[64px] font-medium leading-none">{'23°'}</p>
        </div>
        <section aria-labelledby="forecast">
          <h2 id="forecast" className="mb-3 text-h2">
            {t('neutral.forecast')}
          </h2>
          <ul className="divide-y divide-[#c7d9ec] rounded-2xl bg-white/70">
            {DAYS.map((day) => (
              <li key={day.key} className="flex items-center justify-between px-4 py-3 text-body">
                <span>{t(`neutral.days.${day.key}`)}</span>
                <span className="tabular">
                  {`${t('neutral.high')} ${day.high}° · ${t('neutral.low')} ${day.low}°`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
