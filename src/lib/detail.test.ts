import {
  daysDone,
  flowerFor,
  monthBounds,
  monthCalendar,
  monthStats,
  shiftMonth,
  toggledCount,
} from './detail'
import type { Checkins, Habit } from './types'

// Thursday 3 December 2026.
const TODAY = new Date(2026, 11, 3)

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: true,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-11-01',
  ...over,
})

const done = (...keys: string[]): Checkins => ({ water: Object.fromEntries(keys.map((k) => [k, 1])) })

describe('monthCalendar', () => {
  it('starts on the right Sunday-first column and lists every day', () => {
    const { lead, days } = monthCalendar(habit(), {}, new Date(2026, 11, 15), TODAY)
    expect(lead).toBe(2) // Dec 1, 2026 is a Tuesday: Sun and Mon are blank
    expect(days).toHaveLength(31)
    expect(days[0].key).toBe('2026-12-01')
  })

  it('marks done, missed, pending today and future days', () => {
    const { days } = monthCalendar(habit(), done('2026-12-01', '2026-12-03'), TODAY, TODAY)
    expect(days[0].state).toBe('done')
    expect(days[1].state).toBe('missed') // Dec 2
    expect(days[2]).toMatchObject({ state: 'done', isToday: true })
    expect(days[3].state).toBe('future')
    expect(days[0].editable).toBe(true)
    expect(days[3].editable).toBe(false)
  })

  it('shows today as pending until it is done', () => {
    const { days } = monthCalendar(habit(), {}, TODAY, TODAY)
    expect(days[2]).toMatchObject({ state: 'pending', editable: true })
  })

  it('marks unscheduled weekdays as off and days before the habit existed', () => {
    const mondays = habit({ days: [1], createdAt: '2026-12-02' })
    const { days } = monthCalendar(mondays, {}, TODAY, TODAY)
    expect(days[0].state).toBe('before') // Dec 1
    expect(days[1].state).toBe('off') // Dec 2, a Wednesday
    expect(days[6]).toMatchObject({ key: '2026-12-07', state: 'future' })
    expect(days[1].editable).toBe(false)
  })

  it('keeps a done day done even when it is no longer scheduled', () => {
    const mondays = habit({ days: [1] })
    const { days } = monthCalendar(mondays, done('2026-12-02'), TODAY, TODAY)
    expect(days[1].state).toBe('done')
  })

  it('needs the whole goal for a done day', () => {
    const big = habit({ dailyGoal: 3 })
    const c: Checkins = { water: { '2026-12-01': 2, '2026-12-02': 3 } }
    const { days } = monthCalendar(big, c, TODAY, TODAY)
    expect(days[0].state).toBe('missed')
    expect(days[1].state).toBe('done')
  })
})

describe('monthStats', () => {
  it('counts done out of scheduled days so far', () => {
    expect(monthStats(habit(), done('2026-12-01', '2026-12-03'), TODAY, TODAY)).toEqual({ done: 2, total: 3 })
  })

  it('ignores unscheduled days and days before the start', () => {
    const h = habit({ days: [1, 3], createdAt: '2026-12-02' })
    // Wed Dec 2 and Thu... only Wed is scheduled so far (Dec 1 is before the habit existed)
    expect(monthStats(h, {}, TODAY, TODAY)).toEqual({ done: 0, total: 1 })
  })

  it('is empty for a month before the habit existed', () => {
    expect(monthStats(habit({ createdAt: '2026-12-01' }), {}, new Date(2026, 10, 10), TODAY)).toEqual({
      done: 0,
      total: 0,
    })
  })
})

describe('daysDone', () => {
  it('counts completed days only', () => {
    const big = habit({ dailyGoal: 2 })
    expect(daysDone(big, { water: { a: 2, b: 1, c: 3 } })).toBe(2)
    expect(daysDone(habit(), {})).toBe(0)
  })
})

describe('flowerFor', () => {
  it('starts as a sprout and grows with the best streak', () => {
    expect(flowerFor(0)).toEqual({ stage: 'sprout', name: 'sprout', next: { name: 'bud', daysLeft: 7 } })
    expect(flowerFor(6)).toMatchObject({ stage: 'sprout', next: { name: 'bud', daysLeft: 1 } })
    expect(flowerFor(7)).toMatchObject({ stage: 'bud', next: { name: 'full bloom', daysLeft: 23 } })
    expect(flowerFor(29)).toMatchObject({ stage: 'bud', next: { name: 'full bloom', daysLeft: 1 } })
    expect(flowerFor(30)).toEqual({ stage: 'bloom', name: 'full bloom', next: null })
    expect(flowerFor(500).stage).toBe('bloom')
  })
})

describe('toggledCount', () => {
  it('fills a missed day and clears a done one', () => {
    expect(toggledCount(0, 3)).toBe(3)
    expect(toggledCount(2, 3)).toBe(3)
    expect(toggledCount(3, 3)).toBe(0)
  })
})

describe('month bounds', () => {
  it('runs from the start month to this month', () => {
    const { first, last } = monthBounds(habit({ createdAt: '2026-09-14' }), TODAY)
    expect(first).toEqual(new Date(2026, 8, 1))
    expect(last).toEqual(new Date(2026, 11, 1))
    expect(shiftMonth(last, -1)).toEqual(new Date(2026, 10, 1))
    expect(shiftMonth(new Date(2026, 0, 1), -1)).toEqual(new Date(2025, 11, 1))
  })
})
