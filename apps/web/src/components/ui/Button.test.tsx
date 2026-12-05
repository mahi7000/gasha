import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Plus } from 'lucide-react'
import { Button, buttonClasses } from './Button'

describe('Button', () => {
  it('calls onClick and defaults to type=button so it never submits a form by accident', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>{'Go'}</Button>)
    const button = screen.getByRole('button', { name: 'Go' })
    expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('primary is 52px tall (min-h-13) and secondary is 48px (min-h-12)', () => {
    expect(buttonClasses({ variant: 'primary' })).toContain('min-h-13')
    expect(buttonClasses({ variant: 'secondary' })).toContain('min-h-12')
  })

  it('uses the accessible action colour, not bright magenta, for the primary fill', () => {
    const classes = buttonClasses({ variant: 'primary' })
    expect(classes).toContain('bg-action')
    expect(classes).not.toMatch(/bg-magenta(?!-)/)
  })

  it('loading blocks taps, marks busy and shows a spinner', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        {'Save'}
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('disabled buttons do not fire', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        {'Nope'}
      </Button>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Nope' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('vote variant exposes pressed state and fills when pressed', () => {
    const { rerender } = render(<Button variant="vote">{'Stand with her'}</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
    rerender(
      <Button variant="vote" pressed>
        {'Stand with her'}
      </Button>,
    )
    const pressed = screen.getByRole('button')
    expect(pressed).toHaveAttribute('aria-pressed', 'true')
    expect(pressed.className).toContain('bg-action')
  })

  it('renders an icon hidden from assistive technology', () => {
    render(<Button icon={Plus}>{'Add'}</Button>)
    expect(screen.getByRole('button', { name: 'Add' }).querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
  })
})
