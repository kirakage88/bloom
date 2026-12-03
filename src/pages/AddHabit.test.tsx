import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS } from '../lib/types'
import { useBloom } from '../store/useBloom'

const NOW = new Date(2026, 11, 3, 10, 0)

function open() {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits: [],
    checkins: {},
    settings: { ...DEFAULT_SETTINGS },
  })
  return render(
    <MemoryRouter initialEntries={['/habits/new']}>
      <App />
    </MemoryRouter>,
  )
}

const preview = () => screen.getByRole('article', { name: /./ })

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe('Add habit page', () => {
  it('shows a live preview that follows the form', async () => {
    const user = userEvent.setup()
    open()
    expect(within(preview()).getByText('my new habit')).toBeInTheDocument()
    await user.type(screen.getByLabelText('habit name'), 'stretch')
    expect(within(preview()).getByText(/stretch/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'More' }))
    await user.type(screen.getByLabelText(/unit/), 'min')
    expect(within(preview()).getByText(/goal: 2 min · self-care/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Monday' }))
    expect(within(preview()).getByText(/sun · tue · wed/)).toBeInTheDocument()
  })

  it('fills the form from a starter', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: 'read' }))
    expect(screen.getByLabelText('habit name')).toHaveValue('read 20 pages')
    expect(screen.getByLabelText(/unit/)).toHaveValue('pages')
    const folders = within(screen.getByRole('group', { name: 'folder' }))
    expect(folders.getByRole('button', { name: /study/ })).toHaveAttribute('aria-pressed', 'true')
    expect(within(preview()).getByText(/goal: 20 pages \(\+5 pages per tap\) · study/)).toBeInTheDocument()
  })

  it('lists days Sunday first and switches the reminder off', async () => {
    const user = userEvent.setup()
    open()
    const days = within(screen.getByRole('group', { name: 'which days?' })).getAllByRole('button')
    expect(days.map((d) => d.getAttribute('aria-label'))[0]).toBe('Sunday')
    expect(days).toHaveLength(7)
    await user.click(screen.getByRole('button', { name: 'Reminder' }))
    expect(screen.getByLabelText('remind me at')).toBeDisabled()
    expect(within(preview()).getByText('no reminder')).toBeInTheDocument()
  })

  it('sets how much one tap adds, or finishes in one tap, in a dialog', async () => {
    const user = userEvent.setup()
    open()
    const options = screen.getByRole('button', { name: /tap options/ })
    expect(options).toBeDisabled() // a goal of 1 is already one tap
    await user.click(within(screen.getByRole('group', { name: 'Cute starters' })).getByRole('button', { name: 'study' }))
    expect(options).toHaveTextContent('+15 min per tap · 4 taps')
    await user.click(options)
    const dialog = screen.getByRole('dialog', { name: 'Tap options' })
    expect(within(dialog).getByLabelText('Each tap adds')).toHaveValue(15)
    expect(within(dialog).getByText('done in 4 taps')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('radio', { name: /finish with one tap/ }))
    expect(within(dialog).queryByLabelText('Each tap adds')).not.toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'save' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(options).toHaveTextContent('one tap finishes it')
    expect(within(preview()).getByText(/\(one tap\)/)).toBeInTheDocument()
    expect(options).toHaveFocus()
  })

  it('throws away dialog changes on cancel or Escape', async () => {
    const user = userEvent.setup()
    open()
    await user.click(within(screen.getByRole('group', { name: 'Cute starters' })).getByRole('button', { name: 'study' }))
    await user.click(screen.getByRole('button', { name: /tap options/ }))
    await user.click(screen.getByRole('radio', { name: /finish with one tap/ }))
    await user.click(screen.getByRole('button', { name: 'cancel' }))
    expect(screen.getByRole('button', { name: /tap options/ })).toHaveTextContent('+15 min per tap')
    await user.click(screen.getByRole('button', { name: /tap options/ }))
    await user.click(screen.getByRole('radio', { name: /finish with one tap/ }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /tap options/ })).toHaveTextContent('+15 min per tap')
  })

  it('adds a custom folder', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: '+ new folder' }))
    await user.type(screen.getByLabelText('New folder name'), 'Me Time{Enter}')
    expect(screen.getByRole('button', { name: /me time/ })).toHaveAttribute('aria-pressed', 'true')
    expect(within(preview()).getByText(/· me time/)).toBeInTheDocument()
  })

  it('asks for a name and a day before planting', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: /plant it/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('give your habit a name')
    expect(useBloom.getState().habits).toHaveLength(0)
    await user.type(screen.getByLabelText('habit name'), 'read')
    for (const d of ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']) {
      await user.click(screen.getByRole('button', { name: d }))
    }
    await user.click(screen.getByRole('button', { name: /plant it/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('pick at least one day')
    expect(useBloom.getState().habits).toHaveLength(0)
  })

  it('plants the habit, saves it and goes to Today', async () => {
    const user = userEvent.setup()
    open()
    await user.type(screen.getByLabelText('habit name'), 'read')
    await user.click(screen.getByRole('button', { name: 'lilac color' }))
    await user.type(screen.getByLabelText(/little note/), 'calm time')
    await user.click(screen.getByRole('button', { name: /plant it/ }))
    const [h] = useBloom.getState().habits
    expect(h).toMatchObject({
      id: 'read',
      name: 'read',
      color: '#E4D4FF',
      note: 'calm time',
      reminderTime: '08:00',
      createdAt: '2026-12-03',
      archived: false,
    })
    expect(screen.getByText(/good morning, Bun/)).toBeInTheDocument()
    const row = within(screen.getByRole('region', { name: /today's habits/i })).getByRole('button', { name: /read/ })
    expect(row).toHaveAttribute('aria-pressed', 'false')
  })

  it('cancel goes back to the habits page', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('link', { name: 'cancel' }))
    expect(screen.getByRole('heading', { name: 'MY HABITS!!' })).toBeInTheDocument()
  })
})
