import { addDays } from 'date-fns'
import { fromKey, toKey } from './dates'
import { dayHasActivity, isPerfectWeek } from './streaks'
import type { Checkins, DateKey, Habit, Settings } from './types'

/**
 * Streak freezes. The rules: you start with 2, earn 1 for each perfect Sunday-to-Saturday week
 * (never more than 3), and a freeze is spent automatically on the first missed day of a running
 * streak. It protects the overall streak only, and the day shows as a snowflake on the garden.
 *
 * Nothing is stored but the days the switch was on. The balance and the frozen days are worked out
 * again from the check-ins each time, so fixing a past day on the calendar can never leave a
 * freeze spent for nothing.
 */
export const START_FREEZES = 2
export const MAX_FREEZES = 3

export interface FreezeState {
  /** Freezes left, as of the end of yesterday. */
  balance: number
  /** Days a freeze covered. */
  frozen: ReadonlySet<DateKey>
}

export function freezeState(
  habits: Habit[],
  checkins: Checkins,
  window: Pick<Settings, 'freezeFrom' | 'freezeTo'>,
  today: Date,
): FreezeState {
  let balance = START_FREEZES
  const frozen = new Set<DateKey>()
  if (!window.freezeFrom) return { balance, frozen }

  const yesterday = toKey(addDays(today, -1))
  const last = window.freezeTo && window.freezeTo < yesterday ? window.freezeTo : yesterday
  const first = fromKey(window.freezeFrom)
  // Today is not over, so it is never spent on. A streak running into the first day counts as running.
  let alive = dayHasActivity(habits, checkins, toKey(addDays(first, -1)))

  for (let day = first; toKey(day) <= last; day = addDays(day, 1)) {
    const key = toKey(day)
    if (dayHasActivity(habits, checkins, key)) alive = true
    else if (alive) {
      if (balance > 0) {
        balance--
        frozen.add(key)
      } else alive = false
    }
    // Saturday closes a week. Only weeks that began inside the window can earn a freeze.
    if (day.getDay() === 6) {
      const sunday = addDays(day, -6)
      if (toKey(sunday) >= window.freezeFrom && isPerfectWeek(habits, checkins, sunday)) {
        balance = Math.min(MAX_FREEZES, balance + 1)
      }
    }
  }
  return { balance, frozen }
}

/** What to save when the auto-freeze switch changes: the first day it was on, and the day it ended. */
export function freezeWindowPatch(settings: Settings, on: boolean, today: Date): Partial<Settings> {
  return on
    ? { autoStreakFreeze: true, freezeFrom: settings.freezeFrom ?? toKey(today), freezeTo: undefined }
    : { autoStreakFreeze: false, freezeTo: toKey(addDays(today, -1)) }
}
