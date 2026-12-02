import { buildYearGrid, toKey } from './dates'
import {
  dayLevel,
  habitLongestStreak,
  habitStreak,
  overallLongestStreak,
  overallStreak,
} from './streaks'
import type { Checkins, Habit, Weekday } from './types'

// Thursday, fixed so tests never depend on the real clock.
const TODAY = new Date(2026, 11, 3)
const ALL_DAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6]

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id,
  name: id,
  emoji: '🌸',
  color: '#F4A6C6',
  folder: 'self-care',
  days: ALL_DAYS,
  reminderTime: null,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
  ...over,
})

/** Mark `habit` done on `offsets` days before TODAY (0 = today). */
const doneOn = (checkins: Checkins, id: string, offsets: number[]): Checkins => {
  const out: Checkins = { ...checkins, [id]: { ...(checkins[id] ?? {}) } }
  for (const o of offsets) {
    const d = new Date(TODAY)
    d.setDate(d.getDate() - o)
    out[id][toKey(d)] = 1
  }
  return out
}

describe('habitStreak', () => {
  it('counts consecutive done days ending today', () => {
    const h = habit('water')
    expect(habitStreak(h, doneOn({}, 'water', [0, 1, 2]), TODAY)).toBe(3)
  })

  it('keeps the streak alive when today is not done yet', () => {
    const h = habit('water')
    expect(habitStreak(h, doneOn({}, 'water', [1, 2, 3]), TODAY)).toBe(3)
  })

  it('breaks on a missed past scheduled day', () => {
    const h = habit('water')
    expect(habitStreak(h, doneOn({}, 'water', [0, 1, 3]), TODAY)).toBe(2)
  })

  it('skips unscheduled days instead of breaking on them', () => {
    // Mon/Wed/Fri only. Today is Thursday; Wed(1), Mon(3), Fri(6) done.
    const h = habit('pilates', { days: [1, 3, 5] })
    expect(habitStreak(h, doneOn({}, 'pilates', [1, 3, 6]), TODAY)).toBe(3)
  })

  it('respects a daily goal above one', () => {
    const h = habit('water', { dailyGoal: 3 })
    const c: Checkins = { water: { [toKey(TODAY)]: 2 } }
    expect(habitStreak(h, c, TODAY)).toBe(0)
    c.water[toKey(TODAY)] = 3
    expect(habitStreak(h, c, TODAY)).toBe(1)
  })

  it('is zero with no check-ins', () => {
    expect(habitStreak(habit('water'), {}, TODAY)).toBe(0)
  })
})

describe('habitLongestStreak', () => {
  it('finds the best run even when the current one is shorter', () => {
    const h = habit('water')
    const c = doneOn({}, 'water', [0, 5, 6, 7, 8])
    expect(habitLongestStreak(h, c, TODAY)).toBe(4)
  })

  it('is zero with no check-ins', () => {
    expect(habitLongestStreak(habit('water'), {}, TODAY)).toBe(0)
  })
})

describe('overallStreak', () => {
  it('counts a day if at least one habit is done', () => {
    const habits = [habit('a'), habit('b')]
    let c = doneOn({}, 'a', [0, 2])
    c = doneOn(c, 'b', [1])
    expect(overallStreak(habits, c, TODAY)).toBe(3)
  })

  it('does not break when today has no activity yet', () => {
    const habits = [habit('a')]
    expect(overallStreak(habits, doneOn({}, 'a', [1, 2]), TODAY)).toBe(2)
  })

  it('ignores archived habits', () => {
    const habits = [habit('a', { archived: true })]
    expect(overallStreak(habits, doneOn({}, 'a', [0, 1]), TODAY)).toBe(0)
  })

  it('computes the longest run across habits', () => {
    const habits = [habit('a'), habit('b')]
    let c = doneOn({}, 'a', [0, 1, 5])
    c = doneOn(c, 'b', [6, 7])
    expect(overallLongestStreak(habits, c)).toBe(3)
  })
})

describe('dayLevel', () => {
  const habits = [habit('a'), habit('b'), habit('c'), habit('d')]

  it('is 0 when nothing is done', () => {
    expect(dayLevel(habits, {}, TODAY)).toBe(0)
  })

  it('scales with the share of habits completed', () => {
    expect(dayLevel(habits, doneOn({}, 'a', [0]), TODAY)).toBe(1)
    let c = doneOn({}, 'a', [0])
    c = doneOn(c, 'b', [0])
    expect(dayLevel(habits, c, TODAY)).toBe(2)
    c = doneOn(c, 'c', [0])
    expect(dayLevel(habits, c, TODAY)).toBe(3)
    c = doneOn(c, 'd', [0])
    expect(dayLevel(habits, c, TODAY)).toBe(4)
  })

  it('only counts habits scheduled that day', () => {
    // Thursday is weekday 4; this habit is Mon only.
    const monOnly = [habit('a', { days: [1] })]
    expect(dayLevel(monOnly, doneOn({}, 'a', [0]), TODAY)).toBe(0)
  })
})

describe('buildYearGrid', () => {
  it('is 53 weeks of 7 days, Sunday first, ending in the current week', () => {
    const grid = buildYearGrid(TODAY)
    expect(grid).toHaveLength(53)
    expect(grid.every((col) => col.length === 7)).toBe(true)
    expect(grid[0][0].date.getDay()).toBe(0)
    const last = grid[52]
    expect(last.some((c) => c.key === toKey(TODAY))).toBe(true)
  })

  it('flags days after today as future', () => {
    const last = buildYearGrid(TODAY)[52]
    expect(last.filter((c) => c.future)).toHaveLength(2) // Fri, Sat
  })
})
