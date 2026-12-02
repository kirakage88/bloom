import { addDays, differenceInCalendarDays } from 'date-fns'
import { fromKey, toKey } from './dates'
import type { Checkins, DateKey, Habit } from './types'

/** How far back streak walks look. Keeps loops bounded. */
const MAX_LOOKBACK_DAYS = 800

export const isScheduled = (habit: Habit, date: Date): boolean =>
  habit.days.includes(date.getDay() as Habit['days'][number])

export const isDone = (habit: Habit, checkins: Checkins, key: DateKey): boolean =>
  (checkins[habit.id]?.[key] ?? 0) >= habit.dailyGoal

const activeHabits = (habits: Habit[]) => habits.filter((h) => !h.archived)

/**
 * A habit's own streak: consecutive scheduled days that were done, ending at
 * today. Unscheduled days are skipped. If today is scheduled but not done yet,
 * the streak is still alive (it breaks only once the day has passed).
 */
export function habitStreak(habit: Habit, checkins: Checkins, today: Date): number {
  let streak = 0
  const todayK = toKey(today)
  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    const d = addDays(today, -i)
    if (!isScheduled(habit, d)) continue
    const k = toKey(d)
    if (isDone(habit, checkins, k)) streak++
    else if (k === todayK) continue
    else break
  }
  return streak
}

export function habitLongestStreak(habit: Habit, checkins: Checkins, today: Date): number {
  const keys = Object.keys(checkins[habit.id] ?? {}).sort()
  if (keys.length === 0) return 0
  const first = fromKey(keys[0])
  const span = Math.min(differenceInCalendarDays(today, first), MAX_LOOKBACK_DAYS)
  let best = 0
  let run = 0
  for (let i = span; i >= 0; i--) {
    const d = addDays(today, -i)
    if (!isScheduled(habit, d)) continue
    if (isDone(habit, checkins, toKey(d))) {
      run++
      best = Math.max(best, run)
    } else if (i !== 0) run = 0
  }
  return best
}

/** True if at least one active habit was done on that day. */
export const dayHasActivity = (habits: Habit[], checkins: Checkins, key: DateKey): boolean =>
  activeHabits(habits).some((h) => isDone(h, checkins, key))

/**
 * The overall streak counts a day only if at least one habit was done.
 * Today without activity yet does not break it.
 */
export function overallStreak(habits: Habit[], checkins: Checkins, today: Date): number {
  let streak = 0
  const todayK = toKey(today)
  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    const k = toKey(addDays(today, -i))
    if (dayHasActivity(habits, checkins, k)) streak++
    else if (k === todayK) continue
    else break
  }
  return streak
}

export function overallLongestStreak(habits: Habit[], checkins: Checkins): number {
  const all = new Set<DateKey>()
  for (const h of activeHabits(habits)) {
    for (const k of Object.keys(checkins[h.id] ?? {})) if (isDone(h, checkins, k)) all.add(k)
  }
  const keys = [...all].sort()
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const k of keys) {
    const d = fromKey(k)
    run = prev && differenceInCalendarDays(d, prev) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

export type GridLevel = 0 | 1 | 2 | 3 | 4

/**
 * Streak-grid color level: share of that day's scheduled habits completed.
 * 0 = none (or nothing scheduled), 4 = all done.
 */
export function dayLevel(habits: Habit[], checkins: Checkins, date: Date): GridLevel {
  const key = toKey(date)
  const scheduled = activeHabits(habits).filter((h) => isScheduled(h, date))
  if (scheduled.length === 0) return 0
  const done = scheduled.filter((h) => isDone(h, checkins, key)).length
  if (done === 0) return 0
  return Math.min(4, Math.ceil((done / scheduled.length) * 4)) as GridLevel
}
