import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { i18n } from '@/i18n'

beforeEach(async () => {
  window.localStorage.clear()
  // Tests assert on English text; the app itself defaults to Amharic.
  await i18n.changeLanguage('en')
})

afterEach(() => {
  cleanup()
})

// jsdom has no native <dialog> modal behaviour. This minimal stand-in lets the
// Sheet tests run; real focus trapping and Escape are checked in a real browser.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
