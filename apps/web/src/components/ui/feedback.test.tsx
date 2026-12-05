import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Inbox } from 'lucide-react'
import { SafetyBanner } from '@/components/safety/SafetyBanner'
import { SolidarityNotice } from '@/components/safety/SolidarityNotice'
import { Badge, SeverityBadge } from './Badge'
import { Card } from './Card'
import { Chip } from './Chip'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { OfflineBanner } from './OfflineBanner'
import { Milestones, ProgressBar } from './ProgressBar'
import { SkeletonGroup, Skeleton } from './Skeleton'
import { Stepper } from './Stepper'
import { ToastViewport, toast, useToastStore } from './Toast'
import { UpdateBanner } from './UpdateBanner'

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useToastStore.setState({ toasts: [] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows a message in a polite live region and auto-dismisses', () => {
    const { container } = render(<ToastViewport />)
    expect(container.firstElementChild).toHaveAttribute('aria-live', 'polite')
    act(() => {
      toast.success('Saved')
    })
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
    act(() => {
      vi.advanceTimersByTime(4100)
    })
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
  })

  it('errors stay longer than successes', () => {
    render(<ToastViewport />)
    act(() => {
      toast.error('Could not save')
    })
    act(() => {
      vi.advanceTimersByTime(4100)
    })
    expect(screen.getByText('Could not save')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.queryByText('Could not save')).not.toBeInTheDocument()
  })

  it('can be dismissed with its button', () => {
    render(<ToastViewport />)
    act(() => {
      toast.info('Heads up')
    })
    act(() => {
      screen.getByRole('button', { name: 'Dismiss message' }).click()
    })
    expect(screen.queryByText('Heads up')).not.toBeInTheDocument()
  })
})

describe('states', () => {
  it('EmptyState shows icon, title, description and one action', () => {
    render(
      <EmptyState
        icon={Inbox}
        title="No reports yet"
        description="Start one when you are ready"
        action={<button>{'New report'}</button>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'No reports yet' })).toBeInTheDocument()
    expect(screen.getByText('Start one when you are ready')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New report' })).toBeInTheDocument()
  })

  it('ErrorState has plain default copy and a working retry', async () => {
    const onRetry = vi.fn()
    render(<ErrorState onRetry={onRetry} />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('SkeletonGroup announces loading once and hides the blocks', () => {
    render(
      <SkeletonGroup>
        <Skeleton className="h-4" />
      </SkeletonGroup>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })
})

describe('banners', () => {
  it('OfflineBanner appears when the browser goes offline and hides when it returns', () => {
    render(<OfflineBanner />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    act(() => {
      window.dispatchEvent(new Event('offline'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('You are offline')
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    act(() => {
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    vi.restoreAllMocks()
  })

  it('UpdateBanner is hidden until visible and wires both actions', async () => {
    const onUpdate = vi.fn()
    const onDismiss = vi.fn()
    const { rerender } = render(
      <UpdateBanner visible={false} onUpdate={onUpdate} onDismiss={onDismiss} />,
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    rerender(<UpdateBanner visible onUpdate={onUpdate} onDismiss={onDismiss} />)
    await userEvent.click(screen.getByRole('button', { name: 'Update' }))
    await userEvent.click(screen.getByRole('button', { name: 'Not now' }))
    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('SolidarityNotice carries the exact FR-DIM-12 wording', () => {
    render(<SolidarityNotice />)
    expect(screen.getByRole('note')).toHaveTextContent(
      'Votes show solidarity and request attention. They do not decide whether an allegation is true.',
    )
  })

  it('SafetyBanner renders a note with an optional title', () => {
    render(
      <SafetyBanner tone="private" title="Private">
        {'Only you can see this report.'}
      </SafetyBanner>,
    )
    expect(screen.getByRole('note')).toHaveTextContent('Private')
    expect(screen.getByRole('note')).toHaveTextContent('Only you can see this report.')
  })
})

describe('progress', () => {
  it('Stepper names the step and marks the current one', () => {
    render(<Stepper current={2} total={6} />)
    expect(screen.getAllByText('Step 2 of 6').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
    expect(document.querySelector('[aria-current="step"]')).toBe(screen.getAllByRole('listitem')[1])
  })

  it('ProgressBar exposes value and clamps out-of-range values', () => {
    const { rerender } = render(<ProgressBar value={40} label="Signatures" />)
    expect(screen.getByRole('progressbar', { name: 'Signatures' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    )
    rerender(<ProgressBar value={250} max={100} label="Signatures" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  })

  it('Milestones has an accessible summary', () => {
    render(<Milestones reached={2} total={5} label="2 of 5 milestones reached" />)
    expect(screen.getByRole('img', { name: '2 of 5 milestones reached' })).toBeInTheDocument()
  })
})

describe('badges, chips and cards', () => {
  it('Badge always pairs colour with an icon and text', () => {
    render(<Badge tone="verified">{'Verified'}</Badge>)
    const badge = screen.getByText('Verified')
    expect(badge.querySelector('svg')).toBeInTheDocument()
  })

  it('SeverityBadge uses the translated label for each level', () => {
    render(<SeverityBadge level="critical" />)
    expect(screen.getByText('Critical')).toBeInTheDocument()
  })

  it('Chip is a toggle button with pressed state', async () => {
    const onClick = vi.fn()
    render(
      <Chip selected onClick={onClick}>
        {'Harassment'}
      </Chip>,
    )
    const chip = screen.getByRole('button', { name: 'Harassment' })
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(chip.className).toContain('bg-magenta-soft')
    await userEvent.click(chip)
    expect(onClick).toHaveBeenCalled()
  })

  it("Card shows the magenta left edge only when it is the user's own", () => {
    const { rerender } = render(<Card data-testid="c">{'x'}</Card>)
    expect(screen.getByTestId('c').className).not.toContain('border-l-magenta')
    rerender(
      <Card data-testid="c" own>
        {'x'}
      </Card>,
    )
    expect(screen.getByTestId('c').className).toContain('border-l-magenta')
  })
})
