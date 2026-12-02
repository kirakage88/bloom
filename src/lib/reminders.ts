import { addDays } from 'date-fns'
import { isScheduled } from './streaks'
import type { Habit, ReminderTone, Settings } from './types'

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

export type ReminderGroup = 'morning' | 'afternoon' | 'night'

/** Morning before 12:00, afternoon before 18:00, otherwise night. */
export function reminderGroup(hhmm: string): ReminderGroup {
  const m = toMinutes(hhmm)
  return m < 12 * 60 ? 'morning' : m < 18 * 60 ? 'afternoon' : 'night'
}

const MESSAGES: Record<ReminderTone, (name: string) => string> = {
  bestie: (n) => `hey bestie, time for ${n}! you've got this 💕`,
  calm: (n) => `a gentle nudge: ${n} whenever you're ready.`,
  hype: (n) => `LET'S GO! ${n} time, you're on fire! 🔥`,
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
  if (!settings.remindersEnabled || !habit.reminderTime || habit.archived) return null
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
