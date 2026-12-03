import { addDays } from 'date-fns'
import { toKey } from './dates'
import { activeDaysThisYear, badgeShelf, totalCheckins } from './badges'
import { rankHabits } from './ranking'
import type { Checkins, Habit } from './types'

// Thursday 3 December 2026.
const TODAY = new Date(2026, 11, 3)

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id,
  name: id,
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: false,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2025-01-01',
  ...over,
})

/** Done on each of the `n` days ending `endAgo` days before today. */
const run = (id: string, n: number, endAgo = 0): Checkins => ({
  [id]: Object.fromEntries(Array.from({ length: n }, (_, i) => [toKey(addDays(TODAY, -(i + endAgo))), 1])),
})

describe('rankHabits', () => {
  it('sorts by current streak, then by name, and scales the bars', () => {
    const hs = [habit('b'), habit('a'), habit('c')]
    const c: Checkins = { ...run('b', 10), ...run('a', 5), ...run('c', 5) }
    const r = rankHabits(hs, c, TODAY)
    expect(r.map((x) => [x.habit.id, x.streak, x.percent])).toEqual([
      ['b', 10, 100],
      ['a', 5, 50],
      ['c', 5, 50],
    ])
  })

  it('skips archived habits and gives empty bars when nobody has a streak', () => {
    const r = rankHabits([habit('a'), habit('z', { archived: true })], {}, TODAY)
    expect(r).toHaveLength(1)
    expect(r[0]).toMatchObject({ streak: 0, percent: 0 })
    expect(rankHabits([], {}, TODAY)).toEqual([])
  })
})

describe('badgeShelf', () => {
  it('starts locked with progress', () => {
    const shelf = badgeShelf([habit('a')], run('a', 3), TODAY)
    expect(shelf).toHaveLength(6)
    expect(shelf[0]).toMatchObject({ id: 'streak-7', earned: false, state: '3 / 7' })
    expect(shelf[3]).toMatchObject({ id: 'perfect-week', earned: false, state: 'locked' })
    expect(shelf[4].state).toBe('3 / 100')
  })

  it('earns streak badges from the best streak, even after it broke', () => {
    const shelf = badgeShelf([habit('a')], run('a', 31, 20), TODAY) // 31 days in a row, ended 20 days ago
    expect(shelf[0].earned).toBe(true)
    expect(shelf[1]).toMatchObject({ earned: true, state: 'earned' })
    expect(shelf[2]).toMatchObject({ earned: false, state: '31 / 100' })
  })

  it('counts perfect weeks', () => {
    const shelf = badgeShelf([habit('a')], run('a', 30), TODAY)
    expect(shelf[3].earned).toBe(true)
    expect(shelf[3].state).toMatch(/^×\d+$/)
  })

  it('earns 100 check-ins and the whole garden', () => {
    const shelf = badgeShelf([habit('a')], run('a', 365), TODAY)
    expect(shelf[4]).toMatchObject({ earned: true, state: 'earned' })
    expect(shelf[5]).toMatchObject({ earned: true, state: 'earned' })
  })
})

describe('totals', () => {
  it('counts finished habit-days, ignoring archived habits and part-done days', () => {
    const hs = [habit('a', { dailyGoal: 2 }), habit('b', { archived: true })]
    const c: Checkins = { a: { x: 2, y: 1, z: 3 }, b: { x: 1 } }
    expect(totalCheckins(hs, c)).toBe(2)
  })

  it('counts days with any activity in the last 365 days', () => {
    expect(activeDaysThisYear([habit('a')], run('a', 5), TODAY)).toBe(5)
    expect(activeDaysThisYear([habit('a')], run('a', 400), TODAY)).toBe(365)
  })
})
