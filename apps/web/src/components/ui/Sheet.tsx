import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: ReactNode
  className?: string
}

/**
 * Bottom sheet on mobile, centred dialog from `md` up (guide 6.9).
 *
 * Built on the native <dialog> opened with showModal(), so the browser traps
 * focus inside, makes the rest of the page inert, and handles Escape. On top of
 * that we: keep `open` as the single source of truth, close on a tap outside
 * the panel, lock page scroll, and return focus to the element that opened it.
 */
export function Sheet({ open, onClose, title, description, children, className }: SheetProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const returnFocusTo = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Open / close in sync with the prop.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      returnFocusTo.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
      document.body.style.overflow = 'hidden'
    } else if (!open && dialog.open) {
      dialog.close()
      document.body.style.overflow = ''
      returnFocusTo.current?.focus()
      returnFocusTo.current = null
    }
  }, [open])

  // Release the scroll lock if the sheet unmounts while open.
  useEffect(
    () => () => {
      document.body.style.overflow = ''
    },
    [],
  )

  // Escape (native `cancel`) and taps on the backdrop both ask the parent to close.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const handleCancel = (event: Event) => {
      event.preventDefault()
      onCloseRef.current()
    }
    const handleClick = (event: MouseEvent) => {
      if (event.target === dialog) onCloseRef.current()
    }
    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('click', handleClick)
    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('click', handleClick)
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        'fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-sheet bg-surface p-0 text-plum shadow-md',
        'backdrop:bg-[rgb(58_22_54/0.4)] open:animate-sheet-in',
        'md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-sheet md:open:animate-dialog-in',
        className,
      )}
    >
      <div className="px-5 pb-6 pt-3 pb-safe">
        <div aria-hidden="true" className="mx-auto mb-3 h-1 w-9 rounded-full bg-line md:hidden" />
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0 pt-2">
            <h2 id={titleId}>{title}</h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-small text-plum-muted">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onClose()}
            aria-label={t('ui.sheet.close')}
            className="-me-2 inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
          >
            <Icon icon={X} size="button" />
          </button>
        </div>
        {open ? children : null}
      </div>
    </dialog>
  )
}

/** Same component; the guide treats sheets and modals as one pattern. */
export const Modal = Sheet
