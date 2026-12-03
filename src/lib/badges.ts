import { addDays } from 'date-fns'
import { toKey } from './dates'
import { dayHasActivity, isDone, overallLongestStreak, overallStreak, perfectWeeks } from './streaks'
import type { Checkins, DateKey, Habit } from './types'

export interface Badge {
  id: string
  /** The big mark inside the circle. */
  mark: string
  name: string
  earned: boolean
  /** "earned", "×9", "41 / 100" or "locked". */
  state: string
}

const progress = (n: number, goal: number) => `${Math.min(n, goal)} / ${goal}`

/** Every completed habit-day, all time, for habits that are not archived. */
export const totalCheckins = (habits: Habit[], checkins: Checkins): number =>
  habits
    .filter((h) => !h.archived)
    .reduce((n, h) => n + Object.keys(checkins[h.id] ?? {}).filter((k) => isDone(h, checkins, k)).length, 0)

/** Days with at least one habit done in the 365 days up to and including today. */
export function activeDaysThisYear(habits: Habit[], checkins: Checkins, today: Date): number {
  let n = 0
  for (let i = 0; i < 365; i++) if (dayHasActivity(habits, checkins, toKey(addDays(today, -i)))) n++
  return n
}

/**
 * The badge shelf. Streak badges follow the best streak, so a broken streak never takes one back.
 * Built only from what is stored: there are no check-in times, so nothing depends on the hour.
 */
export function badgeShelf(
  habits: Habit[],
  checkins: Checkins,
  today: Date,
  frozen: ReadonlySet<DateKey> = new Set(),
): Badge[] {
  const best = Math.max(overallLongestStreak(habits, checkins, frozen), overallStreak(habits, checkins, today, frozen))
  const streak = (days: number): Badge => ({
    id: `streak-${days}`,
    mark: String(days),
    name: `${days}-day streak`,
    earned: best >= days,
    state: best >= days ? 'earned' : progress(best, days),
  })
  const weeks = perfectWeeks(habits, checkins, today)
  const total = totalCheckins(habits, checkins)
  const garden = activeDaysThisYear(habits, checkins, today)
  return [
    streak(7),
    streak(30),
    streak(100),
    { id: 'perfect-week', mark: '♡', name: 'perfect week', earned: weeks > 0, state: weeks > 0 ? `×${weeks}` : 'locked' },
    { id: 'check-ins', mark: '100', name: '100 check-ins', earned: total >= 100, state: total >= 100 ? 'earned' : progress(total, 100) },
    { id: 'whole-garden', mark: '365', name: 'whole garden', earned: garden >= 365, state: garden >= 365 ? 'earned' : progress(garden, 365) },
  ]
}
