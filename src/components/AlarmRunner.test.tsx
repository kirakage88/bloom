import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Alarm, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'
import { useRinger } from '../store/useRinger'

const ring = vi.fn()
const stopRing = vi.fn()
vi.mock('../lib/sounds', async (orig) => ({
  ...(await orig<typeof import('../lib/sounds')>()),
  soundEngine: { ring: (...args: unknown[]) => (ring(...args), stopRing), preview: vi.fn() },
}))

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

function open(alarms: Alarm[], path = '/today', pinHash: string | null = null) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash },
    unlocked: !pinHash,
    habits: [habit],
    checkins: {},
    settings: { ...DEFAULT_SETTINGS },
    alarms,
    history: [],
  })
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

/** Thursday 3 December 2026, two seconds before noon. */
beforeEach(() => {
  localStorage.clear()
  ring.mockClear()
  stopRing.mockClear()
  useRinger.setState({ ringing: [], snoozes: [], missed: 0 })
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 3, 11, 59, 58))
})
afterEach(() => vi.useRealTimers())

const advance = (ms: number) => act(async () => void vi.advanceTimersByTime(ms))
const types = () => useBloom.getState().history.map((h) => h.type)

describe('ringing', () => {
  it('rings at the minute with a sound, a dialog and a history entry', async () => {
    open([alarm()])
    await advance(1000)
    expect(screen.queryByRole('dialog', { name: 'Alarm ringing' })).not.toBeInTheDocument()
    await advance(2000)
    const dialog = screen.getByRole('dialog', { name: 'Alarm ringing' })
    expect(within(dialog).getByText('wake up')).toBeInTheDocument()
    expect(within(dialog).getByText('12PM')).toBeInTheDocument()
    expect(ring).toHaveBeenCalledWith('chime', 0.7)
    expect(types()).toEqual(['alarm-rang'])
  })

  it('uses the alarm\'s own sound when it has one', async () => {
    open([alarm({ sound: 'harp' })])
    await advance(3000)
    expect(ring).toHaveBeenCalledWith('harp', 0.7)
  })

  it('switches a one-time alarm off after it rings, and keeps it', async () => {
    open([alarm({ kind: 'once', date: '2026-12-03', days: [] })])
    await advance(3000)
    expect(useBloom.getState().alarms).toHaveLength(1)
    expect(useBloom.getState().alarms[0].enabled).toBe(false)
  })

  it('dismiss stops the sound and logs it', async () => {
    open([alarm()])
    await advance(3000)
    fireEvent.click(screen.getByRole('button', { name: 'dismiss' }))
    expect(stopRing).toHaveBeenCalled()
    expect(screen.queryByRole('dialog', { name: 'Alarm ringing' })).not.toBeInTheDocument()
    expect(types()).toEqual(['alarm-rang', 'alarm-dismissed'])
  })

  it('snooze stops the sound, then rings again after the snooze length', async () => {
    open([alarm({ snoozeMinutes: 5 })])
    await advance(3000)
    fireEvent.click(screen.getByRole('button', { name: 'snooze 5 min' }))
    expect(stopRing).toHaveBeenCalled()
    expect(screen.queryByRole('dialog', { name: 'Alarm ringing' })).not.toBeInTheDocument()
    expect(types()).toEqual(['alarm-rang', 'alarm-snoozed'])
    await advance(4 * 60_000)
    expect(screen.queryByRole('dialog', { name: 'Alarm ringing' })).not.toBeInTheDocument()
    await advance(61_000)
    expect(screen.getByRole('dialog', { name: 'Alarm ringing' })).toBeInTheDocument()
    expect(useBloom.getState().history.at(-1)).toMatchObject({ type: 'alarm-rang', detail: 'after snooze' })
  })

  it('stops after about a minute if ignored, and logs it as missed', async () => {
    open([alarm()])
    await advance(3000)
    await advance(60_000)
    expect(screen.queryByRole('dialog', { name: 'Alarm ringing' })).not.toBeInTheDocument()
    expect(stopRing).toHaveBeenCalled()
    expect(useBloom.getState().history.at(-1)).toMatchObject({ type: 'alarm-missed', detail: 'not answered' })
  })

  // The desktop app opens on "/" (also when it starts in the tray at login).
  it('rings on the landing page', async () => {
    open([alarm()], '/')
    await advance(3000)
    expect(screen.getByRole('dialog', { name: 'Alarm ringing' })).toBeInTheDocument()
  })

  it('rings while Bloom is PIN-locked', async () => {
    open([alarm()], '/today', 'salt:hash')
    await advance(3000)
    expect(screen.getByRole('dialog', { name: 'Alarm ringing' })).toBeInTheDocument()
  })

  it('does not ring a switched-off alarm', async () => {
    open([alarm({ enabled: false })])
    await advance(5000)
    expect(ring).not.toHaveBeenCalled()
  })
})

describe('catching up', () => {
  it('reports alarms missed while the app was closed instead of ringing them', async () => {
    localStorage.setItem('bloom:last-seen', new Date(2026, 11, 3, 6, 0).toISOString())
    vi.setSystemTime(new Date(2026, 11, 3, 13, 0))
    open([alarm({ id: 'a', time: '07:00' }), alarm({ id: 'b', time: '12:00', label: 'lunch', kind: 'once', date: '2026-12-03', days: [] })])
    await advance(10)
    expect(ring).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('you missed 2 alarms')
    expect(types()).toEqual(['alarm-missed', 'alarm-missed'])
    expect(useBloom.getState().alarms.find((a) => a.id === 'b')?.enabled).toBe(false) // the one-time one is done
    fireEvent.click(screen.getByRole('button', { name: 'ok' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('says nothing when nothing was missed', async () => {
    localStorage.setItem('bloom:last-seen', new Date(2026, 11, 3, 11, 59).toISOString())
    open([alarm()])
    await advance(10)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('history from habits', () => {
  it('logs a habit being checked, unchecked, planted and archived', () => {
    useBloom.setState({ habits: [], checkins: {}, history: [] })
    const s = useBloom.getState()
    s.addHabit(habit)
    s.tapHabit('water', '2026-12-03', 1)
    s.tapHabit('water', '2026-12-03', 1)
    s.setArchived('water', true)
    expect(types()).toEqual(['planted', 'checked', 'unchecked', 'archived'])
    expect(useBloom.getState().history[1]).toMatchObject({ habitId: 'water', detail: '2026-12-03' })
  })

  it('logs only when a habit becomes done, not for part-way progress', () => {
    useBloom.setState({ habits: [{ ...habit, dailyGoal: 3 }], checkins: {}, history: [] })
    const s = useBloom.getState()
    s.tapHabit('water', '2026-12-03', 3)
    s.tapHabit('water', '2026-12-03', 3)
    expect(types()).toEqual([])
    s.tapHabit('water', '2026-12-03', 3)
    expect(types()).toEqual(['checked'])
    s.resetHabit('water', '2026-12-03')
    expect(types()).toEqual(['checked', 'unchecked'])
  })
})
