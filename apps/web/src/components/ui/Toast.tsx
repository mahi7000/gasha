import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { create } from 'zustand'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

type ToastTone = 'success' | 'info' | 'error'
interface ToastItem {
  id: number
  tone: ToastTone
  message: string
}
interface ToastState {
  toasts: ToastItem[]
  push: (tone: ToastTone, message: string) => number
  dismiss: (id: number) => void
}

const DURATION_MS: Record<ToastTone, number> = { success: 4000, info: 4000, error: 6000 }
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 1

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (tone, message) => {
    const id = nextId++
    set((state) => ({ toasts: [...state.toasts, { id, tone, message }] }))
    timers.set(
      id,
      setTimeout(() => get().dismiss(id), DURATION_MS[tone]),
    )
    return id
  },
  dismiss: (id) => {
    const timer = timers.get(id)
    if (timer) clearTimeout(timer)
    timers.delete(id)
    set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }))
  },
}))

/** Callable from anywhere, including outside React (for example the API client). */
export const toast = {
  success: (message: string) => useToastStore.getState().push('success', message),
  info: (message: string) => useToastStore.getState().push('info', message),
  error: (message: string) => useToastStore.getState().push('error', message),
}

const icons: Record<ToastTone, { icon: LucideIcon; className: string }> = {
  success: { icon: CircleCheck, className: 'text-success' },
  info: { icon: Info, className: 'text-info' },
  error: { icon: CircleAlert, className: 'text-danger' },
}

/**
 * Mount once in the app layout. The container is always present so assistive
 * technology announces new toasts politely (aria-live). Sits above the tab bar.
 */
export function ToastViewport() {
  const { t } = useTranslation()
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)
  return (
    <div
      data-app-chrome
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-5"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            'pointer-events-auto flex w-full max-w-[440px] items-center gap-3 rounded-card border border-line bg-surface py-2 pe-2 ps-4 shadow-sm',
            'motion-safe:animate-toast-in',
          )}
        >
          <Icon icon={icons[item.tone].icon} size="inline" className={icons[item.tone].className} />
          <p className="min-w-0 flex-1 text-small text-plum">{item.message}</p>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label={t('ui.toast.dismiss')}
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-plum-muted hover:bg-peach"
          >
            <Icon icon={X} size="inline" />
          </button>
        </div>
      ))}
    </div>
  )
}
