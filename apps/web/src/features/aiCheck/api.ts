import { api } from '@/lib/api/client'
import { okResponse } from '@/features/auth/schemas'
import { classifySchema, ocrSchema } from './schemas'

export const aiApi = {
  /** The text is analysed and not stored (FR-AI-10). */
  classify: (text: string, uiLanguage: 'am' | 'en') =>
    api('/ai/classify', {
      method: 'POST',
      body: { text, lang_hint: 'auto', ui_lang: uiLanguage },
      schema: classifySchema,
    }),

  /** The screenshot goes as the raw request body; the extracted text comes back for the person to correct. */
  ocr: (image: Blob) => api('/ai/ocr', { method: 'POST', body: image, schema: ocrSchema }),

  /** Only whether it helped, the category and the severity. Never the message (FR-AI-11). */
  feedback: (helpful: boolean, category: string, severity: string) =>
    api('/ai/feedback', {
      method: 'POST',
      body: { helpful, category, severity },
      schema: okResponse,
    }),
}
