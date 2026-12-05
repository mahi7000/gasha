import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Droplet, Square, Undo2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { Sheet } from '@/components/ui/Sheet'

type Tool = 'blur' | 'box'
interface Region {
  tool: Tool
  x: number
  y: number
  w: number
  h: number
}

const MAX_SIDE = 1200
/** Blur is a coarse pixelation, so a face or a plate cannot be recovered. */
const PIXEL = 18

/** Draws the picture and every region on top of it. Pure canvas work, no state. */
function paint(canvas: HTMLCanvasElement, image: ImageBitmap, regions: Region[]) {
  const context = canvas.getContext('2d')
  if (!context) return
  context.imageSmoothingEnabled = true
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  for (const region of regions) {
    const x = Math.max(0, Math.round(region.x))
    const y = Math.max(0, Math.round(region.y))
    const w = Math.min(canvas.width - x, Math.round(region.w))
    const h = Math.min(canvas.height - y, Math.round(region.h))
    if (w < 2 || h < 2) continue
    if (region.tool === 'box') {
      context.fillStyle = '#000'
      context.fillRect(x, y, w, h)
    } else {
      const small = document.createElement('canvas')
      small.width = Math.max(1, Math.round(w / PIXEL))
      small.height = Math.max(1, Math.round(h / PIXEL))
      small.getContext('2d')?.drawImage(canvas, x, y, w, h, 0, 0, small.width, small.height)
      context.imageSmoothingEnabled = false
      context.drawImage(small, 0, 0, small.width, small.height, x, y, w, h)
      context.imageSmoothingEnabled = true
    }
  }
}

function Editor({
  file,
  onDone,
  onCancel,
}: {
  file: File
  onDone: (dataUrl: string) => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [image, setImage] = useState<ImageBitmap | null>(null)
  const [tool, setTool] = useState<Tool>('blur')
  const [regions, setRegions] = useState<Region[]>([])
  const [drag, setDrag] = useState<Region | null>(null)

  useEffect(() => {
    let cancelled = false
    void createImageBitmap(file).then((bitmap) => !cancelled && setImage(bitmap))
    return () => {
      cancelled = true
    }
  }, [file])

  // Size the canvas to the picture (never larger than MAX_SIDE) and redraw on every change.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image) return
    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    paint(canvas, image, drag ? [...regions, drag] : regions)
  }, [image, regions, drag])

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const finish = () => {
    if (!drag) return
    // Allow dragging in any direction.
    const region = {
      ...drag,
      x: drag.w < 0 ? drag.x + drag.w : drag.x,
      y: drag.h < 0 ? drag.y + drag.h : drag.y,
      w: Math.abs(drag.w),
      h: Math.abs(drag.h),
    }
    if (region.w > 4 && region.h > 4) setRegions([...regions, region])
    setDrag(null)
  }

  const exportImage = () => {
    const canvas = canvasRef.current
    if (!canvas || !image) return
    // A new file from the canvas: it carries no camera data, and the original is never kept.
    paint(canvas, image, regions)
    onDone(canvas.toDataURL('image/jpeg', 0.85))
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small text-plum-muted">{t('dimtsachin.image.help')}</p>
      <div role="group" aria-label={t('dimtsachin.image.tool')} className="flex flex-wrap gap-2">
        <Chip selected={tool === 'blur'} icon={Droplet} onClick={() => setTool('blur')}>
          {t('dimtsachin.image.blur')}
        </Chip>
        <Chip selected={tool === 'box'} icon={Square} onClick={() => setTool('box')}>
          {t('dimtsachin.image.box')}
        </Chip>
        <Button
          variant="ghost"
          icon={Undo2}
          disabled={regions.length === 0}
          onClick={() => setRegions(regions.slice(0, -1))}
        >
          {t('dimtsachin.redaction.undo')}
        </Button>
      </div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t('dimtsachin.image.canvas')}
        className="max-h-[50dvh] w-full touch-none rounded-btn border border-line object-contain"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          const start = point(event)
          setDrag({ tool, x: start.x, y: start.y, w: 0, h: 0 })
        }}
        onPointerMove={(event) => {
          if (!drag) return
          const now = point(event)
          setDrag({ ...drag, w: now.x - drag.x, h: now.y - drag.y })
        }}
        onPointerUp={finish}
        onPointerCancel={() => setDrag(null)}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button disabled={!image} onClick={exportImage}>
          {t('dimtsachin.image.done')}
        </Button>
      </div>
    </div>
  )
}

/** Cover faces, names and anything that identifies someone. Only the new, covered copy is kept (plan 3.4.4). */
export function ImageRedactor({
  file,
  onDone,
  onCancel,
}: {
  file: File | null
  onDone: (dataUrl: string) => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet
      open={file !== null}
      onClose={onCancel}
      title={t('dimtsachin.image.title')}
      className="md:max-w-2xl"
    >
      {file ? <Editor file={file} onDone={onDone} onCancel={onCancel} /> : null}
    </Sheet>
  )
}
