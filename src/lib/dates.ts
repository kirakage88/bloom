import { addDays, format, parse, startOfWeek } from 'date-fns'
import type { DateKey } from './types'

/** Injectable clock so tests never depend on the real date. */
export type Clock = () => Date
export const systemClock: Clock = () => new Date()

export const KEY_FORMAT = 'yyyy-MM-dd'

/** Local-timezone key for a date. */
export const toKey = (d: Date): DateKey => format(d, KEY_FORMAT)

export const fromKey = (key: DateKey): Date => parse(key, KEY_FORMAT, new Date(2000, 0, 1))

/** "Today" from the real clock in the user's timezone. */
export const todayKey = (clock: Clock = systemClock): DateKey => toKey(clock())

export interface GridCell {
  key: DateKey
  date: Date
  future: boolean
}

/**
 * GitHub-style grid: `weeks` columns of 7 rows (Sunday first). The last
 * column is the week containing `today`; days after today are flagged future.
 */
export function buildYearGrid(today: Date, weeks = 53): GridCell[][] {
  const lastWeekStart = startOfWeek(today)
  const todayK = toKey(today)
  const columns: GridCell[][] = []
  for (let w = weeks - 1; w >= 0; w--) {
    const weekStart = addDays(lastWeekStart, -7 * w)
    const col: GridCell[] = []
    for (let r = 0; r < 7; r++) {
      const date = addDays(weekStart, r)
      const key = toKey(date)
      col.push({ key, date, future: key > todayK })
    }
    columns.push(col)
  }
  return columns
}
