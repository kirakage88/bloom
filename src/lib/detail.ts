import { addDays, addMonths, endOfMonth, startOfMonth } from 'date-fns'
import { fromKey, toKey } from './dates'
import { isDone, isScheduled } from './streaks'
import type { Checkins, Habit } from './types'

export type CalendarState = 'done' | 'missed' | 'pending' | 'future' | 'off' | 'before'

export interface CalendarDay {
  key: string
  n: number
  date: Date
  state: CalendarState
  isToday: boolean
  /** Whether tapping may fix this day. */
  editable: boolean
}

/**
 * The month as a Sunday-first calendar: `lead` blank cells, then every day with its state.
 * done: goal met. missed: scheduled, past, not done. pending: scheduled today, not done yet.
 * off: not scheduled that weekday. before: earlier than the habit's first day. future: after today.
 */
export function monthCalendar(
  habit: Habit,
  checkins: Checkins,
  month: Date,
  today: Date,
): { lead: number; days: CalendarDay[] } {
  const first = startOfMonth(month)
  const last = endOfMonth(month)
  const todayK = toKey(today)
  const days: CalendarDay[] = []
  for (let d = first; d <= last; d = addDays(d, 1)) {
    const key = toKey(d)
    const done = isDone(habit, checkins, key)
    let state: CalendarState
    if (key > todayK) state = 'future'
    else if (done) state = 'done'
    else if (key < habit.createdAt) state = 'before'
    else if (!isScheduled(habit, d)) state = 'off'
    else state = key === todayK ? 'pending' : 'missed'
    days.push({
      key,
      n: d.getDate(),
      date: d,
      state,
      isToday: key === todayK,
      editable: state === 'done' || state === 'missed' || state === 'pending',
    })
  }
  return { lead: first.getDay(), days }
}

/** Done days out of scheduled days so far this month (never before the habit started). */
export function monthStats(
  habit: Habit,
  checkins: Checkins,
  month: Date,
  today: Date,
): { done: number; total: number } {
  let done = 0
  let total = 0
  for (const day of monthCalendar(habit, checkins, month, today).days) {
    if (day.state === 'done') {
      done++
      total++
    } else if (day.state === 'missed' || day.state === 'pending') {
      total++
    }
  }
  return { done, total }
}

/** Every day the habit was completed, all time. */
export const daysDone = (habit: Habit, checkins: Checkins): number =>
  Object.keys(checkins[habit.id] ?? {}).filter((k) => isDone(habit, checkins, k)).length

export type FlowerStage = 'sprout' | 'bud' | 'bloom'

export interface Flower {
  stage: FlowerStage
  /** What to call the stage. */
  name: string
  /** The next stage's name and how many more streak days it needs, or null at full bloom. */
  next: { name: string; daysLeft: number } | null
}

/** Best-streak days at which the flower grows into the next stage. */
export const FLOWER_STAGES: { stage: FlowerStage; name: string; from: number }[] = [
  { stage: 'sprout', name: 'sprout', from: 0 },
  { stage: 'bud', name: 'bud', from: 7 },
  { stage: 'bloom', name: 'full bloom', from: 30 },
]

/** The flower follows the best streak, so a broken streak never wilts it. */
export function flowerFor(bestStreak: number): Flower {
  let i = 0
  FLOWER_STAGES.forEach((s, idx) => {
    if (bestStreak >= s.from) i = idx
  })
  const next = FLOWER_STAGES[i + 1]
  return {
    stage: FLOWER_STAGES[i].stage,
    name: FLOWER_STAGES[i].name,
    next: next ? { name: next.name, daysLeft: next.from - bestStreak } : null,
  }
}

/** Tapping a calendar day: a finished day is cleared, anything else is marked fully done. */
export const toggledCount = (current: number, goal: number): number => (current >= goal ? 0 : goal)

/** First and last months the calendar may show: the habit's start month to this month. */
export function monthBounds(habit: Habit, today: Date): { first: Date; last: Date } {
  return { first: startOfMonth(fromKey(habit.createdAt)), last: startOfMonth(today) }
}

export const shiftMonth = (month: Date, by: number): Date => startOfMonth(addMonths(month, by))
