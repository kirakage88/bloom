import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026, noon.
const NOW = new Date(2026, 11, 3, 12, 0)

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id,
  name: id,
  emoji: '🌸',
  color: '#F4A6C6',
  folder: 'self-care',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: '09:00',
  reminderEnabled: true,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
  ...over,
})

function open(habits: Habit[]) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits,
    checkins: {},
    settings: { ...DEFAULT_SETTINGS },
  })
  return render(
    <MemoryRouter initialEntries={['/reminders']}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const HABITS = [
  habit('skincare', { reminderTime: '07:30' }),
  habit('study', { reminderTime: '14:00', days: [1, 2, 3, 4, 5] }),
  habit('journal', { reminderTime: '21:00' }),
]

describe('Reminders page', () => {
  it('groups reminders by time of day with their messages', () => {
    open(HABITS)
    expect(screen.getByRole('heading', { name: 'REMINDERS!!' })).toBeInTheDocument()
    const morning = screen.getByRole('region', { name: 'rise & shine' })
    expect(within(morning).getByText('7:30AM')).toBeInTheDocument()
    expect(within(morning).getByText(/hey bestie, time for skincare/)).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'midday focus' })).getByText(/weekdays/)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'cozy wind-down' })).toBeInTheDocument()
  })

  it('switches one reminder off and on', async () => {
    const user = userEvent.setup()
    open(HABITS)
    await user.click(screen.getByRole('button', { name: 'study reminder' }))
    expect(useBloom.getState().habits.find((h) => h.id === 'study')?.reminderEnabled).toBe(false)
    expect(screen.getByRole('button', { name: 'study reminder' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows what is next up, and moves past a switched-off reminder', async () => {
    const user = userEvent.setup()
    open(HABITS)
    const next = screen.getByRole('region', { name: 'Next reminder' })
    expect(within(next).getByText('2PM')).toBeInTheDocument()
    expect(within(next).getByText('study · in 2 hrs')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'study reminder' }))
    expect(within(next).getByText('journal · in 9 hrs')).toBeInTheDocument()
  })

  it('says when nothing is coming up or reminders are paused', async () => {
    const user = userEvent.setup()
    open(HABITS)
    await user.click(screen.getByRole('button', { name: 'All reminders' }))
    expect(useBloom.getState().settings.remindersEnabled).toBe(false)
    expect(screen.getByText('reminders are paused ☾')).toBeInTheDocument()
  })

  it('changes the tone and every message with it', async () => {
    const user = userEvent.setup()
    open(HABITS)
    await user.click(screen.getByRole('radio', { name: 'hype' }))
    expect(useBloom.getState().settings.tone).toBe('hype')
    expect(screen.getByRole('radio', { name: 'hype' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getAllByText(/LET'S GO! skincare time/).length).toBeGreaterThan(0)
  })

  it('saves quiet hours and moves a reminder inside them to when they end', () => {
    open([habit('late', { reminderTime: '23:00' })])
    expect(screen.getByLabelText('from')).toHaveValue('22:00')
    fireEvent.change(screen.getByLabelText('to'), { target: { value: '08:30' } })
    expect(useBloom.getState().settings.quietEnd).toBe('08:30')
    expect(within(screen.getByRole('region', { name: 'Next reminder' })).getByText('8:30AM')).toBeInTheDocument()
  })

  it('has a friendly empty state', () => {
    open([])
    expect(screen.getByText('no reminders yet ♡')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /set a time when you add a habit/ })).toHaveAttribute('href', '/habits/new')
    expect(screen.getByText('nothing coming up ♡')).toBeInTheDocument()
  })

  it('turns browser notifications on only when the browser allows it', async () => {
    const user = userEvent.setup()
    const request = vi.fn().mockResolvedValue('denied')
    vi.stubGlobal('Notification', Object.assign(vi.fn(), { permission: 'default', requestPermission: request }))
    open(HABITS)
    await user.click(screen.getByRole('checkbox', { name: 'browser notifications' }))
    expect(request).toHaveBeenCalled()
    expect(useBloom.getState().settings.notifications).toBe(false)
    expect(await screen.findByRole('status')).toHaveTextContent(/blocked/)

    request.mockResolvedValue('granted')
    await user.click(screen.getByRole('checkbox', { name: 'browser notifications' }))
    expect(useBloom.getState().settings.notifications).toBe(true)
  })

  it('disables notifications where the browser has none', () => {
    open(HABITS)
    expect(screen.getByRole('checkbox', { name: 'browser notifications' })).toBeDisabled()
  })
})
