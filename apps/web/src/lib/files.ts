import { IMAGE_COMPRESSION } from '@/config/limits'
import type { EvidenceKind } from '@/config/limits'
import { i18n } from '@/i18n'

/** Which kind of evidence a file is, or null when GASHA does not accept it. */
export function evidenceKind(file: Pick<File, 'type' | 'name'>): EvidenceKind | null {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
  if (file.type === 'application/pdf') return 'pdf'
  if (file.type === 'text/plain' || /\.txt$/i.test(file.name)) return 'text'
  return null
}

/** "2.4 MB" with digits in the current language's number format. */
export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'] as const
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1
  const number = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: digits }).format(
    value,
  )
  return `${number} ${units[unit]}`
}

/** SHA-256 of a file as lowercase hex, computed on the device (FR-REP-05). */
export async function sha256Hex(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

interface CompressOptions {
  maxDimension?: number
  quality?: number
}

/**
 * Shrinks an image before upload: longest side at most 1600 px, JPEG at about 0.8.
 * Falls back to the original file when it is not an image, cannot be decoded, or
 * would get bigger. Redrawing on a canvas also drops camera metadata such as GPS.
 */
export async function compressImage(
  file: File,
  { maxDimension, quality }: CompressOptions = {},
): Promise<File> {
  const limit = maxDimension ?? IMAGE_COMPRESSION.maxDimension
  const jpegQuality = quality ?? IMAGE_COMPRESSION.quality
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')
    if (!context) return file
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', jpegQuality),
    )
    if (!blob || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', {
      type: 'image/jpeg',
      lastModified: file.lastModified,
    })
  } catch {
    return file
  }
}
