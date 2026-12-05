import { useCallback, useEffect, useRef, useState } from 'react'
import { loadDraft, saveDraft } from './drafts'
import { emptyDraft } from './schemas'
import type { ReportDraft } from './schemas'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

const AUTOSAVE_DELAY_MS = 700

/**
 * The report being written. Every change is saved to IndexedDB (encrypted) a moment
 * after the person stops typing (FR-REP-02), and again if they leave the screen.
 * A brand-new draft is not written until something is entered, so opening and
 * closing the wizard leaves nothing behind.
 */
export function useReportDraft(requestedId: string | null) {
  const [draft, setDraft] = useState<ReportDraft | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const latest = useRef<ReportDraft | null>(null)
  const dirty = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    // The id appears in the address after the first save; that is not a different draft.
    if (requestedId && latest.current?.id === requestedId) return
    let cancelled = false
    void (async () => {
      const loaded = requestedId ? await loadDraft(requestedId) : null
      if (cancelled) return
      const next = loaded ?? emptyDraft(requestedId ?? crypto.randomUUID())
      latest.current = next
      setDraft(next)
    })()
    return () => {
      cancelled = true
    }
  }, [requestedId])

  const write = useCallback(async () => {
    const current = latest.current
    if (!current || !dirty.current) return
    dirty.current = false
    setSaveState('saving')
    try {
      await saveDraft(current)
      setSaveState('saved')
    } catch {
      dirty.current = true
      setSaveState('error')
    }
  }, [])

  const update = useCallback(
    (patch: Partial<ReportDraft>) => {
      const base = latest.current
      if (!base) return
      const next = { ...base, ...patch }
      latest.current = next
      dirty.current = true
      setDraft(next)
      setSaveState('idle')
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void write(), AUTOSAVE_DELAY_MS)
    },
    [write],
  )

  /** Saves right now, for example before moving to the next step. */
  const flush = useCallback(async () => {
    window.clearTimeout(timer.current)
    await write()
  }, [write])

  /** Stops saving, because the draft was sent or deleted. */
  const discard = useCallback(() => {
    window.clearTimeout(timer.current)
    dirty.current = false
    latest.current = null
  }, [])

  // Leaving the screen with something unsaved: save it, do not lose it.
  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      void write()
    },
    [write],
  )

  return { draft, update, flush, discard, saveState }
}
