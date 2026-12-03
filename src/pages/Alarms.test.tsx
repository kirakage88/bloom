import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Alarm, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026, 10:00.
const NOW = new Date(2026, 11, 3, 10, 0)

const alarm = (over: Partial<Alarm> = {}): Alarm => ({
  id: 'alarm-1',
  label: 'wake up',
  habitId: null,
  kind: 'recurring',
  date: null,
  time: '12:00',
  days: [0, 1, 2, 3, 4, 5, 6],
  enabled: true,
  sound: null,
  snoozeMinutes: 5,
  createdAt: new Date(2026, 0, 1).toISOString(),
  ...over,
})

const habit: Habit = {
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: false,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
}

function open(alarms: Alarm[] = []) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits: [habit],
    checkins: {},
    settings: { ...DEFAULT_SETTINGS },
    alarms,
    history: [],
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
afterEach(() => vi.useRealTimers())

const section = () => screen.getByRole('region', { name: /ring me/ })

describe('Alarms section', () => {
  it('lists alarms with when they ring next, and has an empty state', () => {
    open([alarm({ days: [1, 2, 3, 4, 5], label: 'wake up' })])
    const row = within(section()).getByText('wake up').closest('li')!
    expect(row).toHaveTextContent('12PM')
    expect(row).toHaveTextContent('weekdays · rings in 2 hrs')
  })

  it('shows an empty state', () => {
    open()
    expect(within(section()).getByText(/no alarms yet/)).toBeInTheDocument()
  })

  it('switches an alarm off and on', async () => {
    const user = userEvent.setup()
    open([alarm()])
    await user.click(screen.getByRole('button', { name: 'wake up alarm' }))
    expect(useBloom.getState().alarms[0].enabled).toBe(false)
    expect(within(section()).getByText(/· off/)).toBeInTheDocument()
  })

  it('adds a repeating alarm linked to a habit, labelled from the habit when blank', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: '+ new alarm' }))
    const dialog = screen.getByRole('dialog', { name: 'New alarm' })
    await user.selectOptions(within(dialog).getByLabelText('linked habit (optional)'), 'water')
    fireEvent.change(within(dialog).getByLabelText('time'), { target: { value: '08:15' } })
    await user.selectOptions(within(dialog).getByLabelText('sound'), 'bubble')
    await user.click(within(dialog).getByRole('button', { name: 'add alarm' }))
    expect(useBloom.getState().alarms).toHaveLength(1)
    expect(useBloom.getState().alarms[0]).toMatchObject({
      label: 'water',
      habitId: 'water',
      time: '08:15',
      sound: 'bubble',
      kind: 'recurring',
      days: [1, 2, 3, 4, 5],
      enabled: true,
      snoozeMinutes: 5,
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('adds a one-time alarm, and refuses a time in the past', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: '+ new alarm' }))
    const dialog = screen.getByRole('dialog', { name: 'New alarm' })
    await user.click(within(dialog).getByRole('radio', { name: 'one time' }))
    fireEvent.change(within(dialog).getByLabelText('date'), { target: { value: '2026-12-03' } })
    fireEvent.change(within(dialog).getByLabelText('time'), { target: { value: '09:00' } })
    await user.click(within(dialog).getByRole('button', { name: 'add alarm' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('pick a time in the future')
    expect(useBloom.getState().alarms).toHaveLength(0)
    fireEvent.change(within(dialog).getByLabelText('time'), { target: { value: '18:00' } })
    await user.type(within(dialog).getByLabelText('label'), 'call mom')
    await user.click(within(dialog).getByRole('button', { name: 'add alarm' }))
    expect(useBloom.getState().alarms[0]).toMatchObject({ kind: 'once', date: '2026-12-03', days: [] })
    expect(within(section()).getByText('one time · Dec 3 · rings in 8 hrs')).toBeInTheDocument()
  })

  it('needs at least one weekday', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: '+ new alarm' }))
    const dialog = screen.getByRole('dialog', { name: 'New alarm' })
    for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']) {
      await user.click(within(dialog).getByRole('button', { name: day }))
    }
    await user.click(within(dialog).getByRole('button', { name: 'add alarm' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('pick at least one day')
  })

  it('edits an alarm and cancel throws changes away', async () => {
    const user = userEvent.setup()
    open([alarm()])
    await user.click(screen.getByRole('button', { name: 'Edit wake up' }))
    await user.clear(screen.getByLabelText('label'))
    await user.type(screen.getByLabelText('label'), 'gym')
    await user.click(screen.getByRole('button', { name: 'cancel' }))
    expect(useBloom.getState().alarms[0].label).toBe('wake up')
    await user.click(screen.getByRole('button', { name: 'Edit wake up' }))
    await user.clear(screen.getByLabelText('label'))
    await user.type(screen.getByLabelText('label'), 'gym')
    await user.click(screen.getByRole('button', { name: 'save' }))
    expect(useBloom.getState().alarms[0]).toMatchObject({ id: 'alarm-1', label: 'gym', enabled: true })
  })

  it('deletes only after a confirmation', async () => {
    const user = userEvent.setup()
    open([alarm()])
    await user.click(screen.getByRole('button', { name: 'Edit wake up' }))
    await user.click(screen.getByRole('button', { name: 'delete' }))
    await user.click(screen.getByRole('button', { name: 'keep it' }))
    expect(useBloom.getState().alarms).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'delete' }))
    await user.click(screen.getByRole('button', { name: 'delete for good' }))
    expect(useBloom.getState().alarms).toHaveLength(0)
  })

  it('feeds the next-up card, even in quiet hours', () => {
    open([alarm({ time: '10:30', label: 'tea time' })])
    const next = screen.getByRole('region', { name: 'Next reminder' })
    expect(within(next).getByText('⏰ tea time · in 30 min')).toBeInTheDocument()
  })
})
