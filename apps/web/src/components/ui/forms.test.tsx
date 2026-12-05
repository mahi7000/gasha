import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from './Checkbox'
import { Input } from './Input'
import { RadioGroup } from './RadioGroup'
import { Textarea } from './Textarea'
import { Toggle } from './Toggle'

describe('Input', () => {
  it('has an always-visible label tied to the control', () => {
    render(<Input label="Phone number" />)
    expect(screen.getByLabelText('Phone number')).toBeInTheDocument()
  })

  it('shows helper text and wires it with aria-describedby', () => {
    render(<Input label="Alias" helper="Any name you like" />)
    expect(screen.getByLabelText('Alias')).toHaveAccessibleDescription('Any name you like')
  })

  it('shows an error with an icon, marks the field invalid and replaces the helper', () => {
    render(<Input label="Phone" helper="Helper" error="Enter a valid number" />)
    const input = screen.getByLabelText('Phone')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a valid number')
    expect(screen.getByRole('alert').querySelector('svg')).toBeInTheDocument()
    expect(screen.queryByText('Helper')).not.toBeInTheDocument()
  })

  it('marks optional fields', () => {
    render(<Input label="Alias" optional />)
    expect(screen.getByText('(optional)')).toBeInTheDocument()
  })

  it('forwards a ref and props like react-hook-form register() does', () => {
    const ref = vi.fn()
    render(
      <Input label="Code" ref={ref} name="code" inputMode="numeric" autoComplete="one-time-code" />,
    )
    const input = screen.getByLabelText('Code')
    expect(ref).toHaveBeenCalledWith(input)
    expect(input).toHaveAttribute('autocomplete', 'one-time-code')
  })
})

describe('Textarea', () => {
  it('counts characters live and respects maxLength', async () => {
    render(<Textarea label="Message" maxLength={10} />)
    expect(screen.getByText('0 / 10')).toBeInTheDocument()
    const field = screen.getByLabelText('Message')
    await userEvent.type(field, 'hello world')
    expect(field).toHaveValue('hello worl')
    expect(screen.getByText('10 / 10')).toBeInTheDocument()
  })

  it('counts a controlled value', () => {
    render(<Textarea label="Message" maxLength={5000} value="abc" onChange={() => {}} />)
    expect(screen.getByText('3 / 5000')).toBeInTheDocument()
  })
})

describe('Checkbox', () => {
  it('toggles by clicking the label and is a real checkbox', async () => {
    render(<Checkbox>{'I am 18 or older'}</Checkbox>)
    const box = screen.getByRole('checkbox', { name: 'I am 18 or older' })
    expect(box).not.toBeChecked()
    await userEvent.click(screen.getByText('I am 18 or older'))
    expect(box).toBeChecked()
  })
})

describe('Toggle', () => {
  function Harness() {
    const [on, setOn] = useState(false)
    return (
      <Toggle checked={on} onChange={setOn} description="Lock after a few minutes">
        {'App lock'}
      </Toggle>
    )
  }

  it('is a switch with an accessible name and description, operable by keyboard', async () => {
    render(<Harness />)
    const toggle = screen.getByRole('switch', { name: 'App lock' })
    expect(toggle).toHaveAccessibleDescription('Lock after a few minutes')
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    toggle.focus()
    await userEvent.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })
})

describe('RadioGroup', () => {
  function Harness({ onChange }: { onChange: (v: string) => void }) {
    const [value, setValue] = useState<string | undefined>('am')
    return (
      <RadioGroup
        legend="Language"
        name="lang"
        value={value}
        onChange={(v) => {
          setValue(v)
          onChange(v)
        }}
        options={[
          { value: 'am', label: 'አማርኛ' },
          { value: 'en', label: 'English', description: 'Use English' },
        ]}
      />
    )
  }

  it('is a labelled group with one selected option', () => {
    render(<Harness onChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'አማርኛ' })).toBeChecked()
    expect(screen.getByRole('radio', { name: /English/ })).not.toBeChecked()
  })

  it('selects by click', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await userEvent.click(screen.getByText('English'))
    expect(onChange).toHaveBeenCalledWith('en')
    expect(screen.getByRole('radio', { name: /English/ })).toBeChecked()
  })
})
