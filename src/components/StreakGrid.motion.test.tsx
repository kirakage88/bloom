import { act, render, screen } from '@testing-library/react'
import type { Habit } from '../lib/types'
import { StreakGrid } from './StreakGrid'

type Callback = (entries: { isIntersecting: boolean }[]) => void

const habit: Habit = {
  id: 'a',
  name: 'a',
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

const NOW = new Date(2026, 11, 3, 10, 0)
const cells = () => screen.getByRole('group', { name: 'Streak garden' }).querySelector('[data-seen]') as HTMLElement

afterEach(() => vi.unstubAllGlobals())

describe('garden fill', () => {
  it('holds the cells back until the garden is seen, then pops them in by column', () => {
    let callback: Callback | null = null
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: Callback) {
          callback = cb
        }
        observe() {}
        disconnect() {}
      },
    )
    render(<StreakGrid habits={[habit]} checkins={{}} today={NOW} />)
    expect(cells().className).toContain('garden-wait')

    act(() => callback?.([{ isIntersecting: true }]))
    expect(cells().className).toContain('garden-in')
    // Each day cell knows its column, which sets how late it pops in.
    const first = cells().querySelector('button') as HTMLElement
    expect(first.style.getPropertyValue('--col')).toBe('0')
    const all = [...cells().querySelectorAll('button')]
    expect(all[8].style.getPropertyValue('--col')).toBe('1')
  })

  it('shows everything at once with reduced motion', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    render(<StreakGrid habits={[habit]} checkins={{}} today={NOW} />)
    expect(cells().className).toContain('garden-in')
    expect(cells().className).not.toContain('garden-wait')
  })
})
