import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Alarm, type Habit, type HistoryEntry, type HistoryType } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026, 10:00 local.
const NOW = new Date(2026, 11, 3, 10, 0)

const habit: Habit = {
  id: 'water',
  name: 'drink water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: false,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-10-05',
}

const alarm: Alarm = {
  id: 'a1',
  label: 'wake up',
  habitId: null,
  kind: 'recurring',
  date: null,
  time: '06:45',
  days: [1, 2, 3, 4, 5],
  enabled: true,
  sound: null,
  snoozeMinutes: 5,
  createdAt: '2026-10-05T00:00:00.000Z',
}

const entry = (id: string, when: Date, type: HistoryType, extra: Partial<HistoryEntry> = {}): HistoryEntry => ({
  id,
  at: when.toISOString(),
  type,
  ...extra,
})

function open(history: HistoryEntry[], path = '/history') {
  useBloom.setState({
    profile: { name: 'Kira', pinHash: null, createdAt: new Date(2026, 9, 12).toISOString() },
    unlocked: true,
    habits: [habit],
    checkins: {},
    settings: { ...DEFAULT_SETTINGS },
    alarms: [alarm],
    history,
  })
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

const SAMPLE = [
  entry('1', new Date(2026, 11, 2, 21, 5), 'planted', { habitId: 'water' }),
  entry('2', new Date(2026, 11, 3, 6, 45), 'alarm-rang', { alarmId: 'a1' }),
  entry('3', new Date(2026, 11, 3, 6, 46), 'alarm-dismissed', { alarmId: 'a1' }),
  entry('4', new Date(2026, 11, 3, 8, 0), 'checked', { habitId: 'water', detail: '2026-12-03' }),
]

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe('History page', () => {
  it('shows a hint when there is nothing yet, and disables clear', () => {
    open([])
    expect(screen.getByRole('heading', { name: 'MY HISTORY!!' })).toBeInTheDocument()
    expect(screen.getByText(/nothing here yet/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'clear history' })).toBeDisabled()
  })

  it('groups entries by day, newest first, with plain-language lines', () => {
    open(SAMPLE)
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings.slice(0, 2)).toEqual(['today', 'yesterday'])
    const today = screen.getByRole('region', { name: 'today' })
    const lines = within(today).getAllByRole('listitem').map((li) => li.textContent)
    expect(lines[0]).toContain('checked drink water')
    expect(lines[1]).toContain('wake up dismissed')
    expect(lines[2]).toContain('wake up rang')
    expect(within(screen.getByRole('region', { name: 'yesterday' })).getByText('planted drink water')).toBeInTheDocument()
  })

  it('filters by check-ins, alarms and habits, keeping the filter in the URL', async () => {
    const user = userEvent.setup()
    open(SAMPLE)
    expect(screen.getByRole('button', { name: 'alarms · 2' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'alarms · 2' }))
    expect(screen.getByText('wake up rang')).toBeInTheDocument()
    expect(screen.queryByText('checked drink water')).toBeNull()
    expect(screen.queryByText('planted drink water')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'habits · 1' }))
    expect(screen.getByText('planted drink water')).toBeInTheDocument()
    expect(screen.queryByText('wake up rang')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'all · 4' }))
    expect(screen.getByText('wake up rang')).toBeInTheDocument()
  })

  it('opens on the filter named in the URL, and tells you when a filter is empty', () => {
    open([entry('1', NOW, 'planted', { habitId: 'water' })], '/history?show=alarms')
    expect(screen.getByText(/nothing in alarms yet/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'alarms · 0' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows the latest 100 and loads older ones on request', async () => {
    const user = userEvent.setup()
    const many = Array.from({ length: 130 }, (_, i) => entry(`e${i}`, new Date(2026, 11, 3, 0, 0, i), 'alarm-rang', { alarmId: 'a1' }))
    open(many)
    expect(screen.getAllByText('wake up rang')).toHaveLength(100)
    await user.click(screen.getByRole('button', { name: 'show more (30 older)' }))
    expect(screen.getAllByText('wake up rang')).toHaveLength(130)
    expect(screen.queryByRole('button', { name: /show more/ })).toBeNull()
  })

  it('clears only after confirming, and leaves habits and alarms alone', async () => {
    const user = userEvent.setup()
    open(SAMPLE)
    await user.click(screen.getByRole('button', { name: 'clear history' }))
    await user.click(screen.getByRole('button', { name: 'keep it' }))
    expect(useBloom.getState().history).toHaveLength(4)
    await user.click(screen.getByRole('button', { name: 'clear history' }))
    await user.click(screen.getByRole('button', { name: 'clear it' }))
    expect(useBloom.getState().history).toEqual([])
    expect(useBloom.getState().habits).toHaveLength(1)
    expect(useBloom.getState().alarms).toHaveLength(1)
    expect(await screen.findByText(/nothing here yet/)).toBeInTheDocument()
  })

  it('is reachable from the Profile and Streaks pages', () => {
    const { unmount } = open([], '/profile')
    expect(screen.getByRole('link', { name: /see my history/ })).toHaveAttribute('href', '/history')
    unmount()
    open([], '/streaks')
    expect(screen.getByRole('link', { name: /see my history/ })).toHaveAttribute('href', '/history')
  })
})

describe('what the store writes', () => {
  it('a check-off adds a "checked" entry', () => {
    useBloom.setState({ habits: [habit], checkins: {}, history: [], alarms: [alarm] })
    useBloom.getState().tapHabit('water', '2026-12-03', 1)
    expect(useBloom.getState().history.map((e) => e.type)).toEqual(['checked'])
  })
})
