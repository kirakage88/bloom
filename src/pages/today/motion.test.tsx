import { render, screen } from '@testing-library/react'
import type { Habit } from '../../lib/types'
import { BloomedBanner } from './BloomedBanner'
import { HabitRow } from './HabitRow'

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

const row = (count: number) => (
  <HabitRow habit={habit} count={count} tone="pink" onTap={() => {}} onLog={() => {}} onReset={() => {}} />
)
const button = () => screen.getByRole('button', { name: /drink water/ })
const circle = () => button().querySelector('span[aria-hidden="true"]') as HTMLElement

describe('check-off pop', () => {
  it('does not play when the page opens with the habit already done', () => {
    render(row(1))
    expect(button()).toHaveAttribute('aria-pressed', 'true')
    expect(circle().className).not.toContain('check-pop')
    expect(button().className).not.toContain('row-pop')
  })

  it('is already checked on the same render, and pops once it was just finished', () => {
    const { rerender } = render(row(0))
    expect(button()).toHaveAttribute('aria-pressed', 'false')
    rerender(row(1))
    // The checked state and the pop arrive together: the state never waits for the animation.
    expect(button()).toHaveAttribute('aria-pressed', 'true')
    expect(circle().className).toContain('check-pop')
    expect(button().className).toContain('row-pop')
    expect(circle().querySelector('svg')?.getAttribute('class')).toContain('check-draw')
  })

  it('does not pop when it is un-checked', () => {
    const { rerender } = render(row(1))
    rerender(row(0))
    expect(circle().className).not.toContain('check-pop')
  })

  it('pops again the next time it is finished', () => {
    const { rerender } = render(row(0))
    rerender(row(1))
    rerender(row(0))
    rerender(row(1))
    expect(circle().className).toContain('check-pop')
  })
})

describe('100% cheer', () => {
  const bar = () => screen.getByRole('progressbar')

  it('is quiet when the page opens already full', () => {
    render(<BloomedBanner done={3} total={3} />)
    expect(bar().className).not.toContain('bar-bounce')
  })

  it('swells the bar the moment the day is complete, and stops when it is not', () => {
    const { rerender } = render(<BloomedBanner done={2} total={3} />)
    expect(bar().className).not.toContain('bar-bounce')
    rerender(<BloomedBanner done={3} total={3} />)
    expect(bar().className).toContain('bar-bounce')
    rerender(<BloomedBanner done={2} total={3} />)
    expect(bar().className).not.toContain('bar-bounce')
  })
})
