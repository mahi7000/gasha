import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorText } from '@/components/ui/Field'
import { deleteVoice, loadVoice, saveVoice } from '../drafts'
import { VOICE_NOTE_MAX_MS } from '../options'
import type { ReportDraft } from '../schemas'

interface VoiceRecorderProps {
  draftId: string
  value: ReportDraft['voiceNote']
  onChange: (value: ReportDraft['voiceNote']) => void
}

const MIME_CHOICES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

const clock = (ms: number) => {
  const total = Math.floor(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/**
 * Optional voice note recorded on the device with MediaRecorder (FR-REP-01). The audio is
 * encrypted and kept with the draft; it only leaves the phone when the report is sent.
 */
export function VoiceRecorder({ draftId, value, onChange }: VoiceRecorderProps) {
  const { t } = useTranslation()
  const supported =
    typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [denied, setDenied] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const timer = useRef<number | undefined>(undefined)

  // Load the saved recording for playback, and release the object URL when done with it.
  useEffect(() => {
    if (!value) return
    let objectUrl: string | null = null
    let cancelled = false
    void loadVoice(draftId).then((blob) => {
      if (!blob || cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setUrl(objectUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [draftId, value])

  // Leaving the screen mid-recording stops the microphone.
  useEffect(
    () => () => {
      window.clearInterval(timer.current)
      if (recorder.current?.state === 'recording') recorder.current.stop()
      stream.current?.getTracks().forEach((track) => track.stop())
    },
    [],
  )

  if (!supported)
    return <p className="text-small text-plum-muted">{t('reports.voice.unsupported')}</p>

  const stop = () => {
    window.clearInterval(timer.current)
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }

  const start = async () => {
    setDenied(false)
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setDenied(true)
      return
    }
    const mimeType = MIME_CHOICES.find((type) => MediaRecorder.isTypeSupported(type))
    const media = new MediaRecorder(stream.current, mimeType ? { mimeType } : undefined)
    const chunks: Blob[] = []
    const startedAt = Date.now()
    media.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data)
    media.onstop = () => {
      stream.current?.getTracks().forEach((track) => track.stop())
      const blob = new Blob(chunks, { type: media.mimeType })
      setRecording(false)
      if (blob.size === 0) return
      void saveVoice(draftId, blob).then(() =>
        onChange({ durationMs: Date.now() - startedAt, mime: blob.type }),
      )
    }
    recorder.current = media
    media.start()
    setElapsed(0)
    setRecording(true)
    timer.current = window.setInterval(() => {
      const ms = Date.now() - startedAt
      setElapsed(ms)
      if (ms >= VOICE_NOTE_MAX_MS) stop()
    }, 250)
  }

  const remove = async () => {
    await deleteVoice(draftId)
    setUrl(null)
    onChange(null)
  }

  return (
    <section aria-labelledby="voice-title" className="flex flex-col gap-3">
      <div>
        <h3 id="voice-title" className="text-label text-plum">
          {t('reports.voice.title')}{' '}
          <span className="font-normal text-plum-muted">{t('ui.input.optional')}</span>
        </h3>
        <p className="text-small text-plum-muted">{t('reports.voice.helper')}</p>
      </div>

      {recording ? (
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Square} onClick={stop}>
            {t('reports.voice.stop')}
          </Button>
          <p role="timer" className="tabular text-body">
            <span
              className="mr-2 inline-block size-2.5 rounded-full bg-danger motion-safe:animate-pulse"
              aria-hidden="true"
            />
            {t('reports.voice.recording', { time: clock(elapsed) })}
          </p>
        </div>
      ) : value && url ? (
        <div className="flex flex-col gap-2">
          {/* Native controls: large, keyboard friendly and familiar. It is the person's own recording, so there is no transcript to caption. */}
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio controls src={url} className="w-full" aria-label={t('reports.voice.title')} />
          <Button
            variant="danger"
            icon={Trash2}
            onClick={() => void remove()}
            className="self-start"
          >
            {t('reports.voice.delete')}
          </Button>
        </div>
      ) : (
        <Button variant="secondary" icon={Mic} onClick={() => void start()} className="self-start">
          {t('reports.voice.record')}
        </Button>
      )}
      {denied ? <ErrorText>{t('reports.voice.denied')}</ErrorText> : null}
    </section>
  )
}
