import { act, render, screen } from '@testing-library/react'
import { confettiBurst, CONFETTI_COUNT, emitHabitDone, onHabitDone } from '../lib/celebrate'
import { DEFAULT_SETTINGS, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'
import { Celebration } from './Celebration'

const blip = vi.fn()
vi.mock('../lib/sounds', () => ({ soundEngine: { blip: (v: number) => blip(v) } }))

const habit: Habit = {
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: false,
  dailyGoal: 2,
  note: '',
  archived: false,
  createdAt: '2026-10-05',
}

function setSettings(patch: Partial<typeof DEFAULT_SETTINGS>) {
  useBloom.setState({ settings: { ...DEFAULT_SETTINGS, ...patch }, habits: [habit], checkins: {}, history: [] })
}

beforeEach(() => {
  blip.mockClear()
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia
})

describe('confettiBurst', () => {
  it('makes a full burst with unique ids, deterministic for a fixed random', () => {
    const a = confettiBurst(0, () => 0.5)
    expect(a).toHaveLength(CONFETTI_COUNT)
    expect(new Set(a.map((p) => p.id)).size).toBe(CONFETTI_COUNT)
    expect(confettiBurst(0, () => 0.5)).toEqual(a)
  })
})

describe('the habit-done event', () => {
  it('fires when a tap finishes a habit, not on part-way taps, fixing a past day, or clearing', () => {
    setSettings({})
    const heard = vi.fn()
    const off = onHabitDone(heard)
    const { tapHabit, toggleDay, resetHabit } = useBloom.getState()
    tapHabit('water', '2026-12-03', 2) // 1 of 2
    expect(heard).not.toHaveBeenCalled()
    tapHabit('water', '2026-12-03', 2) // 2 of 2
    expect(heard).toHaveBeenCalledTimes(1)
    resetHabit('water', '2026-12-03')
    toggleDay('water', '2026-12-01', 2)
    expect(heard).toHaveBeenCalledTimes(1)
    off()
    emitHabitDone()
    expect(heard).toHaveBeenCalledTimes(1)
  })
})

describe('Celebration', () => {
  it('does nothing while both switches are off', () => {
    setSettings({})
    render(<Celebration />)
    act(() => emitHabitDone())
    expect(blip).not.toHaveBeenCalled()
    expect(screen.queryByTestId('confetti')).toBeNull()
  })

  it('blips with cute sounds on, and bursts confetti with confetti on', () => {
    setSettings({ sounds: true, confetti: true })
    render(<Celebration />)
    act(() => emitHabitDone())
    expect(blip).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('confetti').querySelectorAll('.confetti-piece')).toHaveLength(CONFETTI_COUNT)
  })

  it('skips the confetti under reduced motion but still blips', () => {
    setSettings({ sounds: true, confetti: true })
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
    render(<Celebration />)
    act(() => emitHabitDone())
    expect(blip).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('confetti')).toBeNull()
  })

  it('clears the confetti after the burst', () => {
    vi.useFakeTimers()
    setSettings({ confetti: true })
    render(<Celebration />)
    act(() => emitHabitDone())
    expect(screen.getByTestId('confetti')).toBeInTheDocument()
    act(() => void vi.advanceTimersByTime(1500))
    expect(screen.queryByTestId('confetti')).toBeNull()
    vi.useRealTimers()
  })
})
