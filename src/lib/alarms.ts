import { addDays, addMinutes, startOfDay } from 'date-fns'
import { fromKey, toKey } from './dates'
import { nextReminderTime, repeatLabel, toMinutes } from './reminders'
import type { Alarm, AlarmSound, Habit, Settings, Weekday } from './types'

const at = (day: Date, hhmm: string): Date => {
  const m = toMinutes(hhmm)
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60)
}

/**
 * Every time the alarm rings in (after, upTo]. A one-time alarm rings once; a recurring one on each
 * of its weekdays. Times are local wall-clock times, so DST never moves an alarm. Ignores `enabled`.
 */
export function occurrences(alarm: Alarm, after: Date, upTo: Date, limit = 100): Date[] {
  const out: Date[] = []
  if (alarm.kind === 'once') {
    if (!alarm.date) return out
    const when = at(fromKey(alarm.date), alarm.time)
    if (when > after && when <= upTo) out.push(when)
    return out
  }
  for (let day = startOfDay(after); day <= upTo && out.length < limit; day = addDays(day, 1)) {
    if (!alarm.days.includes(day.getDay() as Weekday)) continue
    const when = at(day, alarm.time)
    if (when > after && when <= upTo) out.push(when)
  }
  return out
}

/** The next time an enabled alarm rings strictly after `from`, or null. Looks 8 days ahead for recurring. */
export function nextRing(alarm: Alarm, from: Date): Date | null {
  if (!alarm.enabled) return null
  return occurrences(alarm, from, addDays(from, 8), 1)[0] ?? null
}

/** A one-time alarm switches itself off after it rings (it stays in the list). A recurring one repeats. */
export const afterRing = (alarm: Alarm): Alarm => (alarm.kind === 'once' ? { ...alarm, enabled: false } : alarm)

/** When a snoozed alarm rings again. */
export const snoozeUntil = (from: Date, minutes: number): Date => addMinutes(from, Math.max(1, Math.round(minutes)))

/**
 * Alarms that should have rung while the app was not running: enabled, and due in (lastSeen, now].
 * Only occurrences after the alarm was created count. They are reported, never rung late.
 */
export function missedAlarms(alarms: Alarm[], lastSeen: Date, now: Date): { alarm: Alarm; at: Date }[] {
  const missed: { alarm: Alarm; at: Date }[] = []
  for (const alarm of alarms) {
    if (!alarm.enabled) continue
    const from = new Date(Math.max(lastSeen.getTime(), new Date(alarm.createdAt).getTime()))
    for (const when of occurrences(alarm, from, now)) missed.push({ alarm, at: when })
  }
  return missed.sort((a, b) => a.at.getTime() - b.at.getTime())
}

export interface NextEvent {
  kind: 'alarm' | 'reminder'
  id: string
  label: string
  at: Date
}

/**
 * The one scheduler question: what rings next, and when? Habit reminders follow quiet hours and the
 * master pause switch. Alarms ignore both, because the user set them on purpose.
 */
export function nextEvent(
  habits: Habit[],
  alarms: Alarm[],
  settings: Pick<Settings, 'quietStart' | 'quietEnd' | 'remindersEnabled'>,
  from: Date,
): NextEvent | null {
  let best: NextEvent | null = null
  const consider = (e: NextEvent) => {
    if (!best || e.at < best.at) best = e
  }
  for (const h of habits) {
    const when = nextReminderTime(h, settings, from)
    if (when) consider({ kind: 'reminder', id: h.id, label: h.name, at: when })
  }
  for (const a of alarms) {
    const when = nextRing(a, from)
    if (when) consider({ kind: 'alarm', id: a.id, label: a.label, at: when })
  }
  return best
}

/** "one time · Dec 5" or "weekdays". */
export const alarmWhen = (alarm: Alarm): string =>
  alarm.kind === 'once' ? `one time${alarm.date ? ` · ${shortDate(alarm.date)}` : ''}` : repeatLabel(alarm.days)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortDate = (key: string): string => {
  const d = fromKey(key)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export const SNOOZE_CHOICES = [1, 5, 10, 15, 30]

export interface AlarmForm {
  label: string
  habitId: string | null
  kind: 'once' | 'recurring'
  date: string
  time: string
  days: Weekday[]
  /** null = the default sound. */
  sound: AlarmSound | null
  snoozeMinutes: number
}

export const emptyAlarmForm = (settings: Pick<Settings, 'snoozeMinutes'>, now: Date): AlarmForm => ({
  label: '',
  habitId: null,
  kind: 'recurring',
  date: toKey(now),
  time: '07:00',
  days: [1, 2, 3, 4, 5],
  sound: null,
  snoozeMinutes: settings.snoozeMinutes,
})

export interface AlarmErrors {
  time?: string
  date?: string
  days?: string
}

export function validateAlarm(form: AlarmForm, now: Date): AlarmErrors {
  const errors: AlarmErrors = {}
  if (!/^\d{2}:\d{2}$/.test(form.time)) errors.time = 'pick a time'
  if (form.kind === 'recurring' && form.days.length === 0) errors.days = 'pick at least one day'
  if (form.kind === 'once') {
    if (!form.date) errors.date = 'pick a date'
    else if (!errors.time && at(fromKey(form.date), form.time) <= now) errors.date = 'pick a time in the future'
  }
  return errors
}

/** "alarm 1", "alarm 2"… that is not taken yet. */
export function newAlarmId(existing: string[]): string {
  let n = existing.length + 1
  while (existing.includes(`alarm-${n}`)) n++
  return `alarm-${n}`
}

/** A blank label falls back to the linked habit's name, then to "alarm". */
function labelFor(form: AlarmForm, habits: Habit[]): string {
  const typed = form.label.trim()
  if (typed) return typed
  return habits.find((h) => h.id === form.habitId)?.name ?? 'alarm'
}

function alarmFields(form: AlarmForm, habits: Habit[]): Omit<Alarm, 'id' | 'enabled' | 'createdAt'> {
  const once = form.kind === 'once'
  return {
    label: labelFor(form, habits),
    habitId: form.habitId,
    kind: form.kind,
    date: once ? form.date : null,
    time: form.time,
    days: once ? [] : [...form.days].sort((a, b) => a - b),
    sound: form.sound,
    snoozeMinutes: form.snoozeMinutes,
  }
}

export const buildAlarm = (form: AlarmForm, habits: Habit[], existingIds: string[], now: Date): Alarm => ({
  ...alarmFields(form, habits),
  id: newAlarmId(existingIds),
  enabled: true,
  createdAt: now.toISOString(),
})

export const alarmToForm = (a: Alarm, now: Date): AlarmForm => ({
  label: a.label,
  habitId: a.habitId,
  kind: a.kind,
  date: a.date ?? toKey(now),
  time: a.time,
  days: a.days.length ? [...a.days] : [1, 2, 3, 4, 5],
  sound: a.sound,
  snoozeMinutes: a.snoozeMinutes,
})

/** An edit keeps the id and when it was created. Saving re-enables it, since the time was just chosen. */
export const applyAlarmForm = (a: Alarm, form: AlarmForm, habits: Habit[]): Alarm => ({
  ...alarmFields(form, habits),
  id: a.id,
  enabled: a.enabled,
  createdAt: a.createdAt,
})
