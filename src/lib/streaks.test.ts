import { buildYearGrid, toKey } from './dates'
import {
  checkinsInYear,
  dayLevel,
  daySummary,
  habitLongestStreak,
  habitStreak,
  addAmount,
  nextCount,
  overallLongestStreak,
  overallStreak,
  perfectWeeks,
  tapStep,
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
  reminderEnabled: true,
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

describe('daySummary', () => {
  it('counts only habits scheduled that day', () => {
    const habits = [habit('a'), habit('b', { days: [1] })] // b is Mondays only
    const s = daySummary(habits, doneOn({}, 'a', [0]), TODAY) // Thursday
    expect(s).toEqual({ done: 1, total: 1 })
  })

  it('ignores archived habits and days before a habit existed', () => {
    const habits = [habit('a', { archived: true }), habit('b', { createdAt: '2026-12-04' })]
    expect(daySummary(habits, {}, TODAY)).toEqual({ done: 0, total: 0 })
  })
})

describe('checkinsInYear', () => {
  it('counts completed habit-days in this year only', () => {
    const habits = [habit('a')]
    const c: Checkins = { a: { '2026-01-02': 1, '2026-12-03': 1, '2025-12-30': 1, '2026-12-04': 1 } }
    expect(checkinsInYear(habits, c, TODAY)).toBe(2) // Dec 4 is in the future
  })

  it('does not count a day below the daily goal', () => {
    const habits = [habit('a', { dailyGoal: 2 })]
    expect(checkinsInYear(habits, { a: { '2026-12-03': 1 } }, TODAY)).toBe(0)
  })
})

describe('perfectWeeks', () => {
  it('counts a finished Sun-Sat week where everything was done', () => {
    // Sun Nov 22 to Sat Nov 28 are offsets 11..5 from Thursday Dec 3.
    const c = doneOn({}, 'a', [5, 6, 7, 8, 9, 10, 11])
    expect(perfectWeeks([habit('a')], c, TODAY)).toBe(1)
  })

  it('does not count a week with a missed day', () => {
    const c = doneOn({}, 'a', [5, 6, 7, 8, 9, 10]) // Sunday missed
    expect(perfectWeeks([habit('a')], c, TODAY)).toBe(0)
  })

  it('ignores the current, unfinished week', () => {
    const c = doneOn({}, 'a', [0, 1, 2, 3, 4]) // Sun Nov 29 to Thu Dec 3
    expect(perfectWeeks([habit('a')], c, TODAY)).toBe(0)
  })
})

describe('nextCount', () => {
  it('adds one until the goal, then clears', () => {
    expect(nextCount(0, 3)).toBe(1)
    expect(nextCount(2, 3)).toBe(3)
    expect(nextCount(3, 3)).toBe(0)
    expect(nextCount(0, 1)).toBe(1)
    expect(nextCount(1, 1)).toBe(0)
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

describe('taps with a step', () => {
  it('adds the step, never past the goal, then clears', () => {
    expect(nextCount(0, 60, 15)).toBe(15)
    expect(nextCount(45, 60, 15)).toBe(60)
    expect(nextCount(60, 60, 15)).toBe(0)
    expect(nextCount(50, 60, 15)).toBe(60)
  })

  it('uses the whole goal for a one-tap habit and defaults to 1', () => {
    expect(tapStep({ dailyGoal: 60, step: 15, oneTap: true })).toBe(60)
    expect(tapStep({ dailyGoal: 60, step: 15 })).toBe(15)
    expect(tapStep({ dailyGoal: 8 })).toBe(1)
    expect(tapStep({ dailyGoal: 10, step: 99 })).toBe(10)
    expect(tapStep({ dailyGoal: 10, step: 0 })).toBe(1)
  })

  it('adds a custom amount, capped at the goal', () => {
    expect(addAmount(10, 60, 25)).toBe(35)
    expect(addAmount(50, 60, 25)).toBe(60)
    expect(addAmount(10, 60, -5)).toBe(10)
    expect(addAmount(10, 60, NaN)).toBe(10)
  })
})
