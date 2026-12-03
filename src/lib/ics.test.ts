import { calendarEvents, toIcs } from './ics'
import type { Alarm, Habit } from './types'

// Thursday Dec 3 2026, 10:00 local.
const NOW = new Date(2026, 11, 3, 10, 0)

const alarm = (over: Partial<Alarm>): Alarm => ({
  id: 'a1',
  label: 'wake up',
  habitId: null,
  kind: 'once',
  date: '2026-12-04',
  time: '07:30',
  days: [],
  enabled: true,
  sound: null,
  snoozeMinutes: 5,
  createdAt: '2026-12-01T00:00:00.000Z',
  ...over,
})

const habit = (over: Partial<Habit>): Habit => ({
  id: 'h1',
  name: 'drink water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: '08:00',
  reminderEnabled: true,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
  ...over,
})

describe('calendarEvents', () => {
  it('includes a future one-time alarm and skips past, disabled and date-less ones', () => {
    const ev = calendarEvents(
      [alarm({}), alarm({ id: 'p', date: '2026-12-03', time: '09:00' }), alarm({ id: 'd', enabled: false }), alarm({ id: 'n', date: null })],
      [],
      'bestie',
      NOW,
    )
    expect(ev.map((e) => e.uid)).toEqual(['alarm-a1'])
    expect(ev[0].repeat).toBeNull()
  })

  it('starts a recurring alarm on its next listed day', () => {
    // Weekdays Mon and Wed; Thursday now, so the next is Monday Dec 7.
    const [e] = calendarEvents([alarm({ kind: 'recurring', date: null, days: [1, 3] })], [], 'bestie', NOW)
    expect(e.start).toEqual(new Date(2026, 11, 7, 7, 30))
    expect(e.repeat).toEqual([1, 3])
  })

  it('exports habit reminders with the tone message and skips archived, timeless or switched-off ones', () => {
    const ev = calendarEvents(
      [],
      [habit({}), habit({ id: 'x', archived: true }), habit({ id: 'y', reminderTime: null }), habit({ id: 'z', reminderEnabled: false })],
      'boyfriend',
      NOW,
    )
    expect(ev).toHaveLength(1)
    expect(ev[0].start).toEqual(new Date(2026, 11, 4, 8, 0)) // 8:00 already passed today
    expect(ev[0].note).toContain('drink water')
  })
})

describe('toIcs', () => {
  it('writes a valid calendar with CRLF lines, a floating start and an alert at the start time', () => {
    const ics = toIcs(calendarEvents([alarm({})], [], 'bestie', NOW), NOW)
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART:20261204T073000\r\n')
    expect(ics).toContain('DTEND:20261204T074000\r\n')
    expect(ics).toContain('TRIGGER:PT0S')
    expect(ics).toContain('UID:alarm-a1@bloom.local')
    expect(ics).not.toContain('RRULE')
  })

  it('repeats weekly on the listed days, or daily when every day is listed', () => {
    const weekly = toIcs(calendarEvents([alarm({ kind: 'recurring', date: null, days: [3, 1, 5] })], [], 'bestie', NOW), NOW)
    expect(weekly).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR')
    const daily = toIcs(calendarEvents([], [habit({})], 'bestie', NOW), NOW)
    expect(daily).toContain('RRULE:FREQ=DAILY')
  })

  it('escapes special characters and folds long lines to 75 bytes', () => {
    const ics = toIcs(calendarEvents([alarm({ label: 'a, b; c ' + 'x'.repeat(120) })], [], 'bestie', NOW), NOW)
    expect(ics).toContain('SUMMARY:⏰ a\\, b\\; c')
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
})
