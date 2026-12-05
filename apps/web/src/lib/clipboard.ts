/**
 * Copies text. Uses the Clipboard API when it is available and allowed, and falls
 * back to a hidden textarea. Returns false when both fail, so the caller can show
 * the text in a selectable box instead (plan 2.2.4).
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Permission denied or insecure context: try the fallback below.
  }
  try {
    // An open modal <dialog> makes the rest of the page inert, so the helper
    // element has to live inside it or it cannot be selected.
    const host = document.querySelector('dialog[open]') ?? document.body
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    host.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}
