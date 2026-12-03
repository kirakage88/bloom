import { addDays } from 'date-fns'
import { isScheduled } from './streaks'
import type { Habit, ReminderTone, Settings, Weekday } from './types'

/** "HH:mm" to minutes since midnight. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** True if `at` falls inside quiet hours. Handles ranges crossing midnight. */
export function inQuietHours(at: Date, start: string, end: string): boolean {
  const now = at.getHours() * 60 + at.getMinutes()
  const s = toMinutes(start)
  const e = toMinutes(end)
  if (s === e) return false
  return s < e ? now >= s && now < e : now >= s || now < e
}

/** "08:00" -> "8AM", "21:30" -> "9:30PM". */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const hour = h % 12 || 12
  const suffix = h >= 12 ? 'PM' : 'AM'
  return m ? `${hour}:${String(m).padStart(2, '0')}${suffix}` : `${hour}${suffix}`
}

const DAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

/** "daily", "weekdays", "weekends", or "mon · wed · fri" (Sunday first, like every week in the app). */
export function repeatLabel(days: Weekday[]): string {
  const set = new Set(days)
  if (set.size === 0) return 'never'
  if (set.size === 7) return 'daily'
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d as Weekday))) return 'weekdays'
  if (set.size === 2 && set.has(0) && set.has(6)) return 'weekends'
  return [0, 1, 2, 3, 4, 5, 6]
    .filter((d) => set.has(d as Weekday))
    .map((d) => DAY_NAMES[d])
    .join(' · ')
}

export type ReminderGroup ='morning' | 'afternoon' | 'night'

/** Morning before 12:00, afternoon before 18:00, otherwise night. */
export function reminderGroup(hhmm: string): ReminderGroup {
  const m = toMinutes(hhmm)
  return m < 12 * 60 ? 'morning' : m < 18 * 60 ? 'afternoon' : 'night'
}

const MESSAGES: Record<ReminderTone, (name: string) => string> = {
  bestie: (n) => `hey bestie, time for ${n}! you've got this 💕`,
  calm: (n) => `a gentle nudge: ${n} whenever you're ready.`,
  hype: (n) => `LET'S GO! ${n} time, you're on fire! 🔥`,
  boyfriend: (n) => `hey babe, ${n} time 🥺 proud of you already, love you ♡`,
}

export const reminderMessage = (tone: ReminderTone, habitName: string): string =>
  MESSAGES[tone](habitName)

/**
 * Next time this habit's reminder should fire after `from`, or null.
 * Looks up to 8 days ahead, skips unscheduled days, and moves reminders that
 * land in quiet hours to when quiet hours end.
 */
export function nextReminderTime(
  habit: Habit,
  settings: Pick<Settings, 'quietStart' | 'quietEnd' | 'remindersEnabled'>,
  from: Date,
): Date | null {
  if (!settings.remindersEnabled || !habit.reminderTime || !habit.reminderEnabled || habit.archived) return null
  const [h, m] = habit.reminderTime.split(':').map(Number)
  for (let i = 0; i < 8; i++) {
    const day = addDays(from, i)
    if (!isScheduled(habit, day)) continue
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m)
    if (at <= from) continue
    if (!inQuietHours(at, settings.quietStart, settings.quietEnd)) return at
    const [qh, qm] = settings.quietEnd.split(':').map(Number)
    const after = new Date(at.getFullYear(), at.getMonth(), at.getDate(), qh, qm)
    // Quiet hours that cross midnight end the next morning.
    if (after <= at) after.setDate(after.getDate() + 1)
    return after
  }
  return null
}

export interface ReminderGroupInfo {
  group: ReminderGroup
  /** The small pill above the title. */
  pill: string
  title: string
  ribbon: string
  habits: Habit[]
}

const GROUPS: Omit<ReminderGroupInfo, 'habits'>[] = [
  { group: 'morning', pill: 'morning', title: 'rise & shine', ribbon: '#FFE6A8' },
  { group: 'afternoon', pill: 'afternoon', title: 'midday focus', ribbon: '#CFE0FF' },
  { group: 'night', pill: 'night', title: 'cozy wind-down', ribbon: '#F4A6C6' },
]

/** Habits that have a reminder time, grouped by time of day and sorted by time. Empty groups are left out. */
export function groupReminders(habits: Habit[]): ReminderGroupInfo[] {
  const withTime = habits
    .filter((h) => !h.archived && h.reminderTime)
    .sort((a, b) => toMinutes(a.reminderTime!) - toMinutes(b.reminderTime!) || a.name.localeCompare(b.name))
  return GROUPS.map((g) => ({
    ...g,
    habits: withTime.filter((h) => reminderGroup(h.reminderTime!) === g.group),
  })).filter((g) => g.habits.length > 0)
}

/** The habit whose reminder comes soonest after `from`, and when. */
export function nextUp(
  habits: Habit[],
  settings: Pick<Settings, 'quietStart' | 'quietEnd' | 'remindersEnabled'>,
  from: Date,
): { habit: Habit; at: Date } | null {
  let best: { habit: Habit; at: Date } | null = null
  for (const habit of habits) {
    const at = nextReminderTime(habit, settings, from)
    if (at && (!best || at < best.at)) best = { habit, at }
  }
  return best
}

/** "in 12 min", "in 2 hrs", "in 1 hr 30 min", "in 3 days". */
export function untilLabel(from: Date, at: Date): string {
  const mins = Math.max(0, Math.round((at.getTime() - from.getTime()) / 60_000))
  if (mins < 1) return 'any moment now'
  if (mins < 60) return `in ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours >= 48) return `in ${Math.round(hours / 24)} days`
  const rest = mins % 60
  const hrs = `${hours} ${hours === 1 ? 'hr' : 'hrs'}`
  return rest ? `in ${hrs} ${rest} min` : `in ${hrs}`
}
