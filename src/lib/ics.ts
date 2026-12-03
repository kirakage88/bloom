import { addDays, addMinutes, format, startOfDay } from 'date-fns'
import { fromKey } from './dates'
import { occurrences } from './alarms'
import { reminderMessage, toMinutes } from './reminders'
import type { Alarm, Habit, ReminderTone, Weekday } from './types'

/**
 * Calendar export (iCalendar / .ics). iPhone and iPad web apps cannot ring in the background, but the
 * Calendar app can: import this file once and iOS fires each alert itself, even with Bloom closed.
 * Times are "floating" (no time zone), so they stay at the same wall-clock time wherever the phone is.
 */
export interface CalEvent {
  uid: string
  title: string
  note: string
  /** First occurrence, local wall-clock time. */
  start: Date
  /** Weekdays to repeat on; null for a one-time event. */
  repeat: Weekday[] | null
}

const DAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']
const EVENT_MINUTES = 10

const at = (day: Date, hhmm: string): Date => {
  const m = toMinutes(hhmm)
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60)
}

/** The first time on one of `days` at `time` that is strictly after `now`. */
function firstOn(days: Weekday[], time: string, now: Date): Date | null {
  for (let i = 0; i < 8; i++) {
    const day = addDays(startOfDay(now), i)
    if (!days.includes(day.getDay() as Weekday)) continue
    const when = at(day, time)
    if (when > now) return when
  }
  return null
}

/** Enabled alarms and habit reminders that are still ahead of `now`, as calendar events. */
export function calendarEvents(
  alarms: Alarm[],
  habits: Habit[],
  tone: ReminderTone,
  now: Date,
): CalEvent[] {
  const out: CalEvent[] = []
  for (const a of alarms) {
    if (!a.enabled) continue
    if (a.kind === 'once') {
      if (!a.date) continue
      const when = at(fromKey(a.date), a.time)
      if (when > now) out.push({ uid: `alarm-${a.id}`, title: `⏰ ${a.label}`, note: 'Bloom alarm', start: when, repeat: null })
    } else {
      const start = occurrences(a, now, addDays(now, 8), 1)[0]
      if (start) out.push({ uid: `alarm-${a.id}`, title: `⏰ ${a.label}`, note: 'Bloom alarm', start, repeat: a.days })
    }
  }
  for (const h of habits) {
    if (h.archived || !h.reminderEnabled || !h.reminderTime || h.days.length === 0) continue
    const start = firstOn(h.days, h.reminderTime, now)
    if (start) {
      out.push({
        uid: `habit-${h.id}`,
        title: `${h.emoji} ${h.name}`,
        note: reminderMessage(tone, h.name),
        start,
        repeat: h.days,
      })
    }
  }
  return out
}

const local = (d: Date) => format(d, "yyyyMMdd'T'HHmmss")
const utc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Folds a line to 75 bytes per the spec, never splitting a character. */
function fold(line: string): string[] {
  const enc = new TextEncoder()
  const lines: string[] = []
  let cur = ''
  let bytes = 0
  for (const ch of line) {
    const n = enc.encode(ch).length
    const limit = lines.length === 0 ? 75 : 74 // continuation lines start with a space
    if (bytes + n > limit) {
      lines.push(cur)
      cur = ''
      bytes = 0
    }
    cur += ch
    bytes += n
  }
  lines.push(cur)
  return lines.map((l, i) => (i === 0 ? l : ` ${l}`))
}

/** The text of a .ics file. Each event alerts at the exact start time. */
export function toIcs(events: CalEvent[], now: Date): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bloom//Habit tracker//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH']
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}@bloom.local`, `DTSTAMP:${utc(now)}`)
    lines.push(`DTSTART:${local(e.start)}`, `DTEND:${local(addMinutes(e.start, EVENT_MINUTES))}`)
    if (e.repeat) {
      const byDay = e.repeat.length === 7 ? '' : `;BYDAY=${[...e.repeat].sort().map((d) => DAY_CODES[d]).join(',')}`
      lines.push(`RRULE:${e.repeat.length === 7 ? 'FREQ=DAILY' : 'FREQ=WEEKLY'}${byDay}`)
    }
    lines.push(`SUMMARY:${escapeText(e.title)}`, `DESCRIPTION:${escapeText(e.note)}`)
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText(e.title)}`, 'TRIGGER:PT0S', 'END:VALARM')
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.flatMap(fold).join('\r\n') + '\r\n'
}
