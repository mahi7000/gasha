import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { copyText } from '@/lib/clipboard'
import { Button } from './Button'
import type { ButtonVariant } from './Button'
import { toast } from './Toast'

interface CopyButtonProps {
  text: string
  /** Defaults to "Copy". */
  label?: string
  variant?: ButtonVariant
  className?: string
}

/** Copies `text`, shows "Copied" for two seconds, and says so plainly if the browser refuses. */
export function CopyButton({ text, label, variant = 'secondary', className }: CopyButtonProps) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    if (await copyText(text)) {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error(t('errors.copyFailed'))
    }
  }

  return (
    <Button
      variant={variant}
      icon={copied ? Check : Copy}
      onClick={() => void copy()}
      className={className}
    >
      {copied ? t('common.copied') : (label ?? t('common.copy'))}
    </Button>
  )
}
