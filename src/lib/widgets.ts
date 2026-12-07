import { nextRing } from './alarms'
import { buildYearGrid, toKey } from './dates'
import { dayLevel, isDone, isScheduled, tapStep } from './streaks'
import type { Alarm, Checkins, DateKey, Habit } from './types'

/** The desktop widgets a person can add, in the order the picker shows them. */
export const WIDGETS = [
  { kind: 'garden', name: 'flower garden', about: 'your flowers on their hill' },
  { kind: 'streak', name: 'streak garden', about: 'your streak and the last weeks' },
  { kind: 'today', name: "today's habits", about: 'check things off from the desktop' },
  { kind: 'alarms', name: 'alarms', about: 'what rings next' },
] as const

export type WidgetKind = (typeof WIDGETS)[number]['kind']

export const isWidgetKind = (value: unknown): value is WidgetKind => WIDGETS.some((w) => w.kind === value)

/** Habits due today (the same rule the Today page uses), with how far along each one is. */
export function todayList(habits: Habit[], checkins: Checkins, now: Date) {
  const key = toKey(now)
  return habits
    .filter((h) => !h.archived && isScheduled(h, now) && h.createdAt <= key)
    .map((habit) => ({ habit, count: checkins[habit.id]?.[key] ?? 0, done: isDone(habit, checkins, key) }))
}

/** The next alarms to ring, soonest first. */
export function upcomingAlarms(alarms: Alarm[], now: Date, limit: number): { alarm: Alarm; at: Date }[] {
  return alarms
    .flatMap((alarm) => {
      const at = nextRing(alarm, now)
      return at ? [{ alarm, at }] : []
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, limit)
}

/** A short streak garden: Sunday-first week columns, the last one being this week. */
export function recentGrid(habits: Habit[], checkins: Checkins, frozen: ReadonlySet<DateKey>, now: Date, weeks: number) {
  return buildYearGrid(now, weeks).map((column) =>
    column.map((cell) => ({
      key: cell.key,
      future: cell.future,
      level: cell.future ? 0 : dayLevel(habits, checkins, cell.date),
      frozen: frozen.has(cell.key),
    })),
  )
}

/**
 * What a tap on a habit in the widget should record, or null to ignore it. A finished habit with a
 * goal above one is left alone, so a stray click on the desktop cannot wipe the day's progress.
 */
export function widgetTap(habits: Habit[], checkins: Checkins, habitId: string, now: Date) {
  const row = todayList(habits, checkins, now).find((r) => r.habit.id === habitId)
  if (!row || (row.done && row.habit.dailyGoal > 1)) return null
  return { key: toKey(now), goal: row.habit.dailyGoal, step: tapStep(row.habit) }
}
