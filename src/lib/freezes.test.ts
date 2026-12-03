import { addDays } from 'date-fns'
import { fromKey, toKey } from './dates'
import { freezeState, freezeWindowPatch, MAX_FREEZES, START_FREEZES } from './freezes'
import { overallLongestStreak, overallStreak } from './streaks'
import { DEFAULT_SETTINGS, type Checkins, type Habit } from './types'

// Thursday 3 December 2026.
const TODAY = new Date(2026, 11, 3, 10, 0)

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

/** Check-ins for the given day keys. */
const done = (...keys: string[]): Checkins => ({ a: Object.fromEntries(keys.map((k) => [k, 1])) })

/** Every day from `from` to `to` inclusive, minus the skipped ones. */
function days(from: string, to: string, skip: string[] = []): string[] {
  const out: string[] = []
  for (let d = fromKey(from); toKey(d) <= to; d = addDays(d, 1)) if (!skip.includes(toKey(d))) out.push(toKey(d))
  return out
}

const window = (from: string, to?: string) => ({ freezeFrom: from, freezeTo: to })

describe('freezeState', () => {
  it('starts with 2 freezes and spends nothing before the switch was ever turned on', () => {
    const s = freezeState([habit], done('2026-11-20'), {}, TODAY)
    expect(START_FREEZES).toBe(2)
    expect(s.balance).toBe(2)
    expect(s.frozen.size).toBe(0)
  })

  it('spends one freeze on the first missed day of a running streak', () => {
    // Active Mon 23 to Wed 25, missed Thu 26, active again Fri 27 to Wed 2.
    const c = done(...days('2026-11-23', '2026-11-25'), ...days('2026-11-27', '2026-12-02'))
    const s = freezeState([habit], c, window('2026-11-23'), TODAY)
    expect([...s.frozen]).toEqual(['2026-11-26'])
    expect(s.balance).toBe(1)
  })

  it('spends nothing when no streak is running (misses before any activity)', () => {
    const c = done('2026-11-25', '2026-11-26')
    const s = freezeState([habit], c, window('2026-11-20', '2026-11-24'), TODAY)
    expect(s.frozen.size).toBe(0)
    expect(s.balance).toBe(2)
  })

  it('a streak running into the window counts as running', () => {
    // Active the day before the window starts, missed the first day of it.
    const c = done('2026-11-22', '2026-11-24', '2026-11-25')
    const s = freezeState([habit], c, window('2026-11-23', '2026-11-25'), TODAY)
    expect([...s.frozen]).toEqual(['2026-11-23'])
  })

  it('runs out: the third miss in a row is not covered and the streak breaks', () => {
    const c = done('2026-11-23', '2026-11-24') // then nothing
    const s = freezeState([habit], c, window('2026-11-23'), TODAY)
    expect([...s.frozen]).toEqual(['2026-11-25', '2026-11-26'])
    expect(s.balance).toBe(0)
    expect(overallStreak([habit], c, TODAY, s.frozen)).toBe(0)
  })

  it('does not spend on today, which is not over yet', () => {
    const c = done(...days('2026-11-23', '2026-12-02'))
    const s = freezeState([habit], c, window('2026-11-23'), TODAY)
    expect(s.frozen.size).toBe(0)
    expect(s.balance).toBe(2)
  })

  it('stops protecting after the switch was turned off', () => {
    const c = done('2026-11-23', '2026-11-24')
    const s = freezeState([habit], c, window('2026-11-23', '2026-11-25'), TODAY)
    expect([...s.frozen]).toEqual(['2026-11-25'])
  })

  it('earns one freeze for each perfect Sunday-to-Saturday week, up to 3', () => {
    const week1 = days('2026-11-15', '2026-11-21')
    expect(freezeState([habit], done(...week1), window('2026-11-15', '2026-11-21'), TODAY).balance).toBe(MAX_FREEZES)
    // A second perfect week does not go over the max.
    const both = [...week1, ...days('2026-11-22', '2026-11-28')]
    expect(freezeState([habit], done(...both), window('2026-11-15', '2026-11-28'), TODAY).balance).toBe(MAX_FREEZES)
  })

  it('a week with a miss earns nothing, and a week that started before the window does not count', () => {
    const missed = days('2026-11-15', '2026-11-21', ['2026-11-18'])
    const s = freezeState([habit], done(...missed), window('2026-11-15', '2026-11-21'), TODAY)
    expect(s.balance).toBe(1) // one freeze spent on the Wednesday, none earned
    const partial = freezeState([habit], done(...days('2026-11-15', '2026-11-21')), window('2026-11-17', '2026-11-21'), TODAY)
    expect(partial.balance).toBe(2)
  })

  it('a spent freeze can be earned back by a perfect week', () => {
    // Miss Mon 16 (spend), then a perfect week 22 to 28 (earn).
    const c = done('2026-11-15', ...days('2026-11-17', '2026-11-28'))
    const s = freezeState([habit], c, window('2026-11-15', '2026-11-28'), TODAY)
    expect([...s.frozen]).toEqual(['2026-11-16'])
    expect(s.balance).toBe(2)
  })
})

describe('streaks with frozen days', () => {
  const frozen = new Set(['2026-11-26'])
  const c = done(...days('2026-11-23', '2026-11-25'), ...days('2026-11-27', '2026-12-03'))

  it('a frozen day keeps the streak alive without adding to it', () => {
    expect(overallStreak([habit], c, TODAY)).toBe(7) // 27 Nov to 3 Dec, broken at the 26th
    expect(overallStreak([habit], c, TODAY, frozen)).toBe(10) // plus 23 to 25; the freeze itself adds none
  })

  it('bridges the longest streak too', () => {
    expect(overallLongestStreak([habit], c)).toBe(7)
    expect(overallLongestStreak([habit], c, frozen)).toBe(10)
  })

  it('a frozen day that is not in the way changes nothing', () => {
    expect(overallStreak([habit], c, TODAY, new Set(['2026-11-10']))).toBe(7)
  })
})

describe('freezeWindowPatch', () => {
  it('turning on starts the window today and keeps an older start', () => {
    expect(freezeWindowPatch(DEFAULT_SETTINGS, true, TODAY)).toEqual({
      autoStreakFreeze: true,
      freezeFrom: '2026-12-03',
      freezeTo: undefined,
    })
    expect(freezeWindowPatch({ ...DEFAULT_SETTINGS, freezeFrom: '2026-11-01' }, true, TODAY).freezeFrom).toBe('2026-11-01')
  })

  it('turning off ends the window yesterday', () => {
    expect(freezeWindowPatch({ ...DEFAULT_SETTINGS, autoStreakFreeze: true, freezeFrom: '2026-11-01' }, false, TODAY)).toEqual({
      autoStreakFreeze: false,
      freezeTo: '2026-12-02',
    })
  })
})
