import { addDays, differenceInCalendarDays, startOfWeek } from 'date-fns'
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

const NO_FREEZES: ReadonlySet<DateKey> = new Set()

/**
 * The overall streak counts a day only if at least one habit was done.
 * Today without activity yet does not break it. A frozen day keeps the streak alive
 * without adding to it.
 */
export function overallStreak(
  habits: Habit[],
  checkins: Checkins,
  today: Date,
  frozen: ReadonlySet<DateKey> = NO_FREEZES,
): number {
  let streak = 0
  const todayK = toKey(today)
  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    const k = toKey(addDays(today, -i))
    if (dayHasActivity(habits, checkins, k)) streak++
    else if (k === todayK || frozen.has(k)) continue
    else break
  }
  return streak
}

export function overallLongestStreak(
  habits: Habit[],
  checkins: Checkins,
  frozen: ReadonlySet<DateKey> = NO_FREEZES,
): number {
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
    // A gap made only of frozen days does not break the run.
    const bridged =
      prev !== null &&
      differenceInCalendarDays(d, prev) > 1 &&
      Array.from({ length: differenceInCalendarDays(d, prev) - 1 }, (_, i) => toKey(addDays(prev as Date, i + 1))).every((g) =>
        frozen.has(g),
      )
    run = prev && (differenceInCalendarDays(d, prev) === 1 || bridged) ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

export interface DaySummary {
  done: number
  total: number
}

/**
 * Active habits that were scheduled that day (and already existed), and how
 * many of them were completed.
 */
export function daySummary(habits: Habit[], checkins: Checkins, date: Date): DaySummary {
  const key = toKey(date)
  const scheduled = activeHabits(habits).filter((h) => isScheduled(h, date) && h.createdAt <= key)
  return { total: scheduled.length, done: scheduled.filter((h) => isDone(h, checkins, key)).length }
}

export type GridLevel = 0 | 1 | 2 | 3 | 4

/**
 * Streak-grid color level: share of that day's scheduled habits completed.
 * 0 = none (or nothing scheduled), 4 = all done.
 */
export function dayLevel(habits: Habit[], checkins: Checkins, date: Date): GridLevel {
  const { done, total } = daySummary(habits, checkins, date)
  if (total === 0 || done === 0) return 0
  return Math.min(4, Math.ceil((done / total) * 4)) as GridLevel
}

/** Completed habit-days in the year of `today`, up to and including today. */
export function checkinsInYear(habits: Habit[], checkins: Checkins, today: Date): number {
  const prefix = `${today.getFullYear()}-`
  const todayK = toKey(today)
  let count = 0
  for (const h of activeHabits(habits)) {
    for (const k of Object.keys(checkins[h.id] ?? {})) {
      if (k.startsWith(prefix) && k <= todayK && isDone(h, checkins, k)) count++
    }
  }
  return count
}

/**
 * Finished Sunday-to-Saturday weeks this year where every habit scheduled on
 * every day was done (and at least one habit was scheduled).
 */
export function perfectWeeks(habits: Habit[], checkins: Checkins, today: Date): number {
  const yearStart = new Date(today.getFullYear(), 0, 1)
  let sunday = startOfWeek(yearStart)
  if (sunday < yearStart) sunday = addDays(sunday, 7)
  const todayK = toKey(today)
  let count = 0
  while (toKey(addDays(sunday, 6)) <= todayK) {
    if (isPerfectWeek(habits, checkins, sunday)) count++
    sunday = addDays(sunday, 7)
  }
  return count
}

/** One Sunday-to-Saturday week where every habit scheduled on every day was done (and something was scheduled). */
export function isPerfectWeek(habits: Habit[], checkins: Checkins, sunday: Date): boolean {
  let any = false
  for (let i = 0; i < 7; i++) {
    const s = daySummary(habits, checkins, addDays(sunday, i))
    if (s.total > 0) {
      any = true
      if (s.done < s.total) return false
    }
  }
  return any
}

/** How much one tap adds: the whole goal for a one-tap habit, else its step (default 1). */
export const tapStep = (h: Pick<Habit, 'dailyGoal' | 'step' | 'oneTap'>): number =>
  h.oneTap ? h.dailyGoal : Math.max(1, Math.min(h.step ?? 1, h.dailyGoal))

/** Tapping adds `step` (never past the goal); tapping when full clears the day. */
export const nextCount = (current: number, goal: number, step = 1): number =>
  current >= goal ? 0 : Math.min(goal, current + step)

/** A custom amount (say 25 of 60 min) adds on top of today's count, capped at the goal. */
export const addAmount = (current: number, goal: number, amount: number): number =>
  Math.min(goal, current + Math.max(0, Math.round(amount) || 0))
