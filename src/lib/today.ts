import { addDays, format, startOfWeek } from 'date-fns'
import { toKey } from './dates'
import { daySummary } from './streaks'
import type { Checkins, Habit } from './types'

/** "good morning" before noon, "good afternoon" before 6pm, otherwise "good evening". */
export function greeting(now: Date): string {
  const h = now.getHours()
  return h < 12 ? 'good morning' : h < 18 ? 'good afternoon' : 'good evening'
}

/** Sunday-to-Saturday week range, e.g. "NOV 29 TO DEC 5". */
export function weekRange(today: Date): string {
  const sunday = startOfWeek(today)
  return `${format(sunday, 'MMM d')} to ${format(addDays(sunday, 6), 'MMM d')}`.toUpperCase()
}

/** Encouragement under "today's habits", scaled to however many habits there are. */
export function progressMessage(done: number, total: number): string {
  if (total === 0) return ''
  if (done === 0) return 'fresh start! tap a habit to check it off'
  if (done >= total) return 'all done! perfect day ♡'
  if (done === total - 1) return 'one more to go!'
  const r = done / total
  if (r < 0.25) return 'cute start, keep going!'
  if (r < 0.5) return "you're blooming ✦"
  if (r < 0.6) return 'halfway there, babe!'
  return 'almost there!'
}

export type HeartState = 'full' | 'partial' | 'empty' | 'none' | 'future'

export interface HeartDay {
  key: string
  /** S M T W T F S */
  letter: string
  /** Mon, Tue ... for screen readers. */
  name: string
  done: number
  total: number
  state: HeartState
  isToday: boolean
}

/**
 * Seven hearts, Sunday to Saturday, for the week containing `today`.
 * full = every scheduled habit done, partial = some, empty = none,
 * none = nothing scheduled, future = day has not happened yet.
 */
export function heartWeek(habits: Habit[], checkins: Checkins, today: Date): HeartDay[] {
  const sunday = startOfWeek(today)
  const todayK = toKey(today)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(sunday, i)
    const key = toKey(date)
    const { done, total } = daySummary(habits, checkins, date)
    const state: HeartState =
      key > todayK ? 'future' : total === 0 ? 'none' : done === total ? 'full' : done > 0 ? 'partial' : 'empty'
    return { key, letter: 'SMTWTFS'[i], name: format(date, 'EEE'), done, total, state, isToday: key === todayK }
  })
}
