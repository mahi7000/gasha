import { useCallback, useEffect, useRef, useState } from 'react'
import { emptyCampaignDraft, loadCampaignDraft, saveCampaignDraft } from './draft'
import type { CampaignDraft } from './draft'

export type DraftSaveState = 'idle' | 'saving' | 'saved' | 'error'

/**
 * The campaign being written, saved to the device (encrypted) a moment after each change
 * and again when the person leaves the screen. Same idea as the report draft: nothing is
 * written until something is entered.
 */
export function useCampaignDraft(requestedId: string | null) {
  const [draft, setDraft] = useState<CampaignDraft | null>(null)
  const [saveState, setSaveState] = useState<DraftSaveState>('idle')
  const latest = useRef<CampaignDraft | null>(null)
  const dirty = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (requestedId && latest.current?.id === requestedId) return
    let cancelled = false
    void (async () => {
      const loaded = requestedId ? await loadCampaignDraft(requestedId) : null
      if (cancelled) return
      const next = loaded ?? emptyCampaignDraft(requestedId ?? crypto.randomUUID())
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
      await saveCampaignDraft(current)
      setSaveState('saved')
    } catch {
      dirty.current = true
      setSaveState('error')
    }
  }, [])

  const update = useCallback(
    (patch: Partial<CampaignDraft>) => {
      const base = latest.current
      if (!base) return
      const next = { ...base, ...patch }
      latest.current = next
      dirty.current = true
      setDraft(next)
      setSaveState('idle')
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void write(), 700)
    },
    [write],
  )

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current)
    await write()
  }, [write])

  /** Stops saving, because the draft was sent or thrown away. */
  const discard = useCallback(() => {
    window.clearTimeout(timer.current)
    dirty.current = false
    latest.current = null
  }, [])

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      void write()
    },
    [write],
  )

  return { draft, update, flush, discard, saveState }
}
