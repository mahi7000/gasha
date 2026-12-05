import { useState } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sheet } from './Sheet'

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>{'Open sheet'}</button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Emergency help"
        description="Pick one"
      >
        <button>{'Call police'}</button>
      </Sheet>
    </>
  )
}

const dialog = () => document.querySelector('dialog') as HTMLDialogElement

describe('Sheet', () => {
  it('stays closed until opened, then shows its title, description and content', async () => {
    render(<Harness />)
    expect(dialog()).not.toHaveAttribute('open')
    await userEvent.click(screen.getByRole('button', { name: 'Open sheet' }))
    expect(dialog()).toHaveAttribute('open')
    expect(dialog()).toHaveAccessibleName('Emergency help')
    expect(dialog()).toHaveAccessibleDescription('Pick one')
    expect(screen.getByRole('button', { name: 'Call police' })).toBeInTheDocument()
  })

  it('closes with the close button and returns focus to the opener', async () => {
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Open sheet' })
    opener.focus()
    await userEvent.click(opener)
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(dialog()).not.toHaveAttribute('open')
    expect(opener).toHaveFocus()
  })

  it('closes on Escape (the dialog "cancel" event)', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Open sheet' }))
    act(() => {
      dialog().dispatchEvent(new Event('cancel', { cancelable: true }))
    })
    expect(dialog()).not.toHaveAttribute('open')
  })

  it('closes when the backdrop is tapped but not when the panel is', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Open sheet' }))
    await userEvent.click(screen.getByRole('heading', { name: 'Emergency help' }))
    expect(dialog()).toHaveAttribute('open')
    await userEvent.click(dialog()) // target is the dialog itself = the backdrop area
    expect(dialog()).not.toHaveAttribute('open')
  })

  it('locks page scroll while open and releases it after', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Open sheet' }))
    expect(document.body.style.overflow).toBe('hidden')
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(document.body.style.overflow).toBe('')
  })

  it('does not render its children while closed', () => {
    render(<Harness />)
    expect(
      screen.queryByRole('button', { name: 'Call police', hidden: true }),
    ).not.toBeInTheDocument()
  })
})
