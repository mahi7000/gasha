import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { LanguageSwitcher } from './LanguageSwitcher'
import { cn } from '@/utils/cn'

interface AuthPageProps {
  children: ReactNode
  back?: boolean
  language?: boolean
  className?: string
}

/** Single centred column for pre-login screens. Forms stay narrow even on a desktop. */
export function AuthPage({ children, back, language = true, className }: AuthPageProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <main
      id="main"
      tabIndex={-1}
      className={cn(
        'mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pb-safe pt-safe outline-none',
        className,
      )}
    >
      <div className="flex min-h-14 items-center justify-between gap-3 py-2">
        {back ? (
          <button
            type="button"
            onClick={() => void navigate(-1)}
            aria-label={t('topbar.back')}
            className="-ml-2 inline-flex size-12 items-center justify-center rounded-full text-plum hover:bg-peach"
          >
            <Icon icon={ArrowLeft} size="button" />
          </button>
        ) : (
          <span />
        )}
        {language ? <LanguageSwitcher /> : null}
      </div>
      <div className="flex flex-1 flex-col pb-8">{children}</div>
    </main>
  )
}
