import {
  afterRing,
  alarmToForm,
  alarmWhen,
  applyAlarmForm,
  buildAlarm,
  emptyAlarmForm,
  missedAlarms,
  newAlarmId,
  nextEvent,
  nextRing,
  occurrences,
  snoozeUntil,
  validateAlarm,
} from './alarms'
import { appendHistory, historyEntry, newestFirst } from './history'
import type { Alarm, Habit, HistoryEntry } from './types'

const alarm = (over: Partial<Alarm> = {}): Alarm => ({
  id: 'a1',
  label: 'wake up',
  habitId: null,
  kind: 'recurring',
  date: null,
  time: '07:00',
  days: [0, 1, 2, 3, 4, 5, 6],
  enabled: true,
  sound: null,
  snoozeMinutes: 5,
  createdAt: new Date(2026, 0, 1).toISOString(),
  ...over,
})

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: '09:00',
  reminderEnabled: true,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
  ...over,
})

// Thursday 3 December 2026.
const d = (day: number, h = 0, m = 0, month = 11) => new Date(2026, month, day, h, m)
const quiet = { quietStart: '22:00', quietEnd: '07:00', remindersEnabled: true }

describe('nextRing: one-time alarms', () => {
  const once = (over: Partial<Alarm> = {}) => alarm({ kind: 'once', date: '2026-12-03', time: '15:00', days: [], ...over })

  it('rings later today, tomorrow or never once it has passed', () => {
    expect(nextRing(once(), d(3, 10))).toEqual(d(3, 15))
    expect(nextRing(once({ date: '2026-12-04' }), d(3, 10))).toEqual(d(4, 15))
    expect(nextRing(once(), d(3, 16))).toBeNull()
    expect(nextRing(once({ date: '2026-12-01' }), d(3, 10))).toBeNull()
  })

  it('is strictly after now, and null when off', () => {
    expect(nextRing(once(), d(3, 15))).toBeNull()
    expect(nextRing(once({ enabled: false }), d(3, 10))).toBeNull()
  })

  it('is not scheduled yet for a date more than 8 days away', () => {
    expect(nextRing(once({ date: '2026-12-25' }), d(3, 10))).toBeNull()
  })
})

describe('nextRing: recurring alarms', () => {
  it('rings today if the time is still ahead, otherwise on the next scheduled day', () => {
    const weekdays = alarm({ days: [1, 2, 3, 4, 5] })
    expect(nextRing(weekdays, d(3, 6))).toEqual(d(3, 7))
    expect(nextRing(weekdays, d(3, 8))).toEqual(d(4, 7)) // Friday
    expect(nextRing(weekdays, d(4, 8))).toEqual(d(7, 7)) // skips the weekend to Monday
  })

  it('handles midnight alarms', () => {
    const midnight = alarm({ time: '00:00' })
    expect(nextRing(midnight, d(3, 23, 59))).toEqual(d(4, 0, 0))
    expect(nextRing(midnight, d(4, 0, 0))).toEqual(d(5, 0, 0)) // strictly after
  })

  it('keeps the same wall-clock time across a month where clocks change', () => {
    const daily = alarm({ time: '09:00' })
    for (let day = 1; day <= 31; day++) {
      const next = nextRing(daily, new Date(2027, 2, day, 0, 5))
      expect(next?.getHours()).toBe(9)
      expect(next?.getMinutes()).toBe(0)
    }
  })

  it('has no ring with no weekdays', () => {
    expect(nextRing(alarm({ days: [] }), d(3, 6))).toBeNull()
  })

  it('ignores quiet hours: a 23:00 alarm still rings', () => {
    expect(nextRing(alarm({ time: '23:00' }), d(3, 12))).toEqual(d(3, 23))
  })
})

describe('after ringing and snoozing', () => {
  it('switches a one-time alarm off but keeps it, and leaves recurring ones on', () => {
    const once = alarm({ kind: 'once', date: '2026-12-03' })
    expect(afterRing(once)).toMatchObject({ id: 'a1', enabled: false })
    expect(afterRing(alarm()).enabled).toBe(true)
  })

  it('snoozes by whole minutes, at least one', () => {
    expect(snoozeUntil(d(3, 7, 0), 10)).toEqual(d(3, 7, 10))
    expect(snoozeUntil(d(3, 23, 58), 5)).toEqual(d(4, 0, 3))
    expect(snoozeUntil(d(3, 7, 0), 0)).toEqual(d(3, 7, 1))
  })
})

describe('missedAlarms', () => {
  it('lists what rang while the app was closed, oldest first', () => {
    const alarms = [alarm({ id: 'a', time: '07:00' }), alarm({ id: 'b', time: '12:00' }), alarm({ id: 'c', time: '20:00' })]
    const m = missedAlarms(alarms, d(3, 6, 30), d(3, 13, 0))
    expect(m.map((x) => x.alarm.id)).toEqual(['a', 'b'])
    expect(m[0].at).toEqual(d(3, 7))
  })

  it('counts every missed day of a recurring alarm', () => {
    const m = missedAlarms([alarm({ time: '07:00' })], d(1, 12), d(4, 8))
    expect(m).toHaveLength(3) // Dec 2, 3, 4
  })

  it('skips disabled alarms and one-time alarms outside the window', () => {
    const once = alarm({ id: 'o', kind: 'once', date: '2026-12-02', time: '10:00' })
    expect(missedAlarms([alarm({ enabled: false }), once], d(3, 6), d(3, 13))).toEqual([])
    expect(missedAlarms([once], d(2, 9), d(3, 13))).toHaveLength(1)
  })

  it('never counts times before the alarm was created', () => {
    const fresh = alarm({ createdAt: d(3, 9).toISOString() })
    expect(missedAlarms([fresh], d(3, 0), d(3, 12))).toEqual([]) // 07:00 was before it existed
  })
})

describe('nextEvent', () => {
  it('picks the soonest of reminders and alarms', () => {
    const e = nextEvent([habit({ reminderTime: '09:00' })], [alarm({ time: '08:30' })], quiet, d(3, 8))
    expect(e).toMatchObject({ kind: 'alarm', label: 'wake up', at: d(3, 8, 30) })
    const r = nextEvent([habit({ reminderTime: '08:15' })], [alarm({ time: '08:30' })], quiet, d(3, 8))
    expect(r).toMatchObject({ kind: 'reminder', label: 'water' })
  })

  it('moves a reminder out of quiet hours but not an alarm', () => {
    const e = nextEvent([habit({ reminderTime: '23:00' })], [alarm({ time: '23:00' })], quiet, d(3, 12))
    expect(e).toMatchObject({ kind: 'alarm', at: d(3, 23) })
  })

  it('still rings alarms while all reminders are paused', () => {
    const paused = { ...quiet, remindersEnabled: false }
    expect(nextEvent([habit()], [alarm()], paused, d(3, 6))?.kind).toBe('alarm')
    expect(nextEvent([habit()], [], paused, d(3, 6))).toBeNull()
  })
})

describe('alarm form', () => {
  const now = d(3, 10)
  const base = { ...emptyAlarmForm({ snoozeMinutes: 10 }, now), time: '07:30' }

  it('starts on weekdays with the default snooze', () => {
    expect(base).toMatchObject({ kind: 'recurring', days: [1, 2, 3, 4, 5], snoozeMinutes: 10, sound: null })
  })

  it('needs a time, weekdays for recurring and a future moment for one-time', () => {
    expect(validateAlarm(base, now)).toEqual({})
    expect(validateAlarm({ ...base, days: [] }, now).days).toBeDefined()
    expect(validateAlarm({ ...base, time: '' }, now).time).toBeDefined()
    expect(validateAlarm({ ...base, kind: 'once', date: '2026-12-03', time: '09:00' }, now).date).toBe(
      'pick a time in the future',
    )
    expect(validateAlarm({ ...base, kind: 'once', date: '2026-12-03', time: '11:00' }, now)).toEqual({})
    expect(validateAlarm({ ...base, kind: 'once', date: '' }, now).date).toBe('pick a date')
  })

  it('builds an enabled alarm and labels it from the habit when left blank', () => {
    const a = buildAlarm({ ...base, habitId: 'water' }, [habit()], [], now)
    expect(a).toMatchObject({ id: 'alarm-1', label: 'water', enabled: true, kind: 'recurring', date: null })
    expect(a.createdAt).toBe(now.toISOString())
    expect(buildAlarm(base, [], [], now).label).toBe('alarm')
    expect(buildAlarm({ ...base, label: '  gym  ' }, [], [], now).label).toBe('gym')
  })

  it('keeps one-time and recurring fields apart', () => {
    const once = buildAlarm({ ...base, kind: 'once', date: '2026-12-05' }, [], [], now)
    expect(once).toMatchObject({ date: '2026-12-05', days: [] })
    expect(buildAlarm({ ...base, days: [5, 1] }, [], [], now).days).toEqual([1, 5])
  })

  it('edits without changing id, enabled state or creation time', () => {
    const a = buildAlarm(base, [], [], now)
    const off = { ...a, enabled: false }
    const edited = applyAlarmForm(off, { ...alarmToForm(off, now), time: '08:00' }, [])
    expect(edited).toMatchObject({ id: a.id, enabled: false, createdAt: a.createdAt, time: '08:00' })
  })

  it('gives unique ids', () => {
    expect(newAlarmId([])).toBe('alarm-1')
    expect(newAlarmId(['alarm-1', 'alarm-2'])).toBe('alarm-3')
    expect(newAlarmId(['alarm-2'])).toBe('alarm-3')
  })

  it('describes when it rings', () => {
    expect(alarmWhen(alarm({ days: [1, 2, 3, 4, 5] }))).toBe('weekdays')
    expect(alarmWhen(alarm({ kind: 'once', date: '2026-12-05' }))).toBe('one time · Dec 5')
  })
})

describe('occurrences', () => {
  it('stops at the limit', () => {
    expect(occurrences(alarm(), d(1), d(30), 3)).toHaveLength(3)
  })
})

describe('history', () => {
  const entry = (id: string, at: string): HistoryEntry => ({ id, at, type: 'alarm-rang' })

  it('appends oldest first and keeps only the latest entries', () => {
    let h: HistoryEntry[] = []
    for (let i = 1; i <= 5; i++) h = appendHistory(h, entry(String(i), `2026-12-0${i}T08:00:00.000Z`), 3)
    expect(h.map((e) => e.id)).toEqual(['3', '4', '5'])
  })

  it('lists newest first, with ties keeping the later entry first', () => {
    const h = [entry('a', '2026-12-01T08:00:00.000Z'), entry('b', '2026-12-03T08:00:00.000Z'), entry('c', '2026-12-03T08:00:00.000Z')]
    expect(newestFirst(h).map((e) => e.id)).toEqual(['c', 'b', 'a'])
  })

  it('stamps new entries with unique ids', () => {
    const a = historyEntry('alarm-rang', d(3, 7), { alarmId: 'a1' })
    const b = historyEntry('alarm-missed', d(3, 7))
    expect(a.id).not.toBe(b.id)
    expect(a).toMatchObject({ type: 'alarm-rang', alarmId: 'a1', at: d(3, 7).toISOString() })
  })
})
