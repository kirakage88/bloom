import {
  formatTime,
  groupReminders,
  inQuietHours,
  nextReminderTime,
  nextUp,
  reminderGroup,
  reminderMessage,
  repeatLabel,
  untilLabel,
} from './reminders'
import type { Habit } from './types'

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#9DB6EC',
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

const settings = { quietStart: '22:00', quietEnd: '07:00', remindersEnabled: true }

describe('inQuietHours', () => {
  it('handles ranges that cross midnight', () => {
    expect(inQuietHours(new Date(2026, 11, 3, 23, 30), '22:00', '07:00')).toBe(true)
    expect(inQuietHours(new Date(2026, 11, 3, 3, 0), '22:00', '07:00')).toBe(true)
    expect(inQuietHours(new Date(2026, 11, 3, 12, 0), '22:00', '07:00')).toBe(false)
  })

  it('handles same-day ranges and treats equal bounds as no quiet hours', () => {
    expect(inQuietHours(new Date(2026, 11, 3, 13, 0), '12:00', '14:00')).toBe(true)
    expect(inQuietHours(new Date(2026, 11, 3, 15, 0), '12:00', '14:00')).toBe(false)
    expect(inQuietHours(new Date(2026, 11, 3, 1, 0), '00:00', '00:00')).toBe(false)
  })
})

describe('nextReminderTime', () => {
  const thu8am = new Date(2026, 11, 3, 8, 0)

  it('returns later today when the time has not passed', () => {
    expect(nextReminderTime(habit(), settings, thu8am)).toEqual(new Date(2026, 11, 3, 9, 0))
  })

  it('rolls to tomorrow when the time has passed', () => {
    const thu10am = new Date(2026, 11, 3, 10, 0)
    expect(nextReminderTime(habit(), settings, thu10am)).toEqual(new Date(2026, 11, 4, 9, 0))
  })

  it('skips unscheduled days', () => {
    // Thursday is 4. Only Monday (1): next is Mon Dec 7.
    expect(nextReminderTime(habit({ days: [1] }), settings, thu8am)).toEqual(
      new Date(2026, 11, 7, 9, 0),
    )
  })

  it('moves a reminder inside quiet hours to when they end', () => {
    const night = habit({ reminderTime: '23:00' })
    expect(nextReminderTime(night, settings, thu8am)).toEqual(new Date(2026, 11, 4, 7, 0))
    const early = habit({ reminderTime: '06:00' })
    expect(nextReminderTime(early, settings, thu8am)).toEqual(new Date(2026, 11, 4, 7, 0))
  })

  it('returns null when reminders are off, unset or the habit is archived', () => {
    expect(nextReminderTime(habit(), { ...settings, remindersEnabled: false }, thu8am)).toBeNull()
    expect(nextReminderTime(habit({ reminderTime: null }), settings, thu8am)).toBeNull()
    expect(nextReminderTime(habit({ archived: true }), settings, thu8am)).toBeNull()
  })

  it('returns null when that habit’s own reminder switch is off', () => {
    expect(nextReminderTime(habit({ reminderEnabled: false }), settings, thu8am)).toBeNull()
  })
})

describe('formatTime and repeatLabel', () => {
  it('formats times for chips', () => {
    expect(formatTime('08:00')).toBe('8AM')
    expect(formatTime('07:30')).toBe('7:30AM')
    expect(formatTime('21:30')).toBe('9:30PM')
    expect(formatTime('12:00')).toBe('12PM')
    expect(formatTime('00:05')).toBe('12:05AM')
  })

  it('describes repeat days', () => {
    expect(repeatLabel([0, 1, 2, 3, 4, 5, 6])).toBe('daily')
    expect(repeatLabel([1, 2, 3, 4, 5])).toBe('weekdays')
    expect(repeatLabel([6, 0])).toBe('weekends')
    expect(repeatLabel([5, 1, 3])).toBe('mon · wed · fri')
    expect(repeatLabel([2, 0])).toBe('sun · tue')
    expect(repeatLabel([])).toBe('never')
  })
})

describe('reminderGroup and messages', () => {
  it('groups by time of day', () => {
    expect(reminderGroup('07:30')).toBe('morning')
    expect(reminderGroup('12:00')).toBe('afternoon')
    expect(reminderGroup('18:00')).toBe('night')
  })

  it('changes the message with the tone', () => {
    const msgs = (['bestie', 'calm', 'hype', 'boyfriend'] as const).map((t) => reminderMessage(t, 'journal'))
    expect(new Set(msgs).size).toBe(4)
    expect(msgs.every((m) => m.includes('journal'))).toBe(true)
  })
})

describe('groupReminders', () => {
  it('groups by time of day, sorts by time and skips archived or timeless habits', () => {
    const hs = [
      habit({ id: 'a', name: 'a', reminderTime: '21:30' }),
      habit({ id: 'b', name: 'b', reminderTime: '07:00' }),
      habit({ id: 'c', name: 'c', reminderTime: '14:00' }),
      habit({ id: 'd', name: 'd', reminderTime: '08:00', archived: true }),
      habit({ id: 'e', name: 'e', reminderTime: null }),
      habit({ id: 'f', name: 'f', reminderTime: '19:00' }),
    ]
    const g = groupReminders(hs)
    expect(g.map((x) => [x.group, x.habits.map((h) => h.id)])).toEqual([
      ['morning', ['b']],
      ['afternoon', ['c']],
      ['night', ['f', 'a']],
    ])
  })

  it('leaves out empty groups', () => {
    expect(groupReminders([habit({ reminderTime: '09:00' })]).map((x) => x.group)).toEqual(['morning'])
    expect(groupReminders([])).toEqual([])
  })
})

describe('nextUp', () => {
  const from = new Date(2026, 11, 3, 12, 0)
  it('picks the soonest reminder', () => {
    const hs = [
      habit({ id: 'late', reminderTime: '20:00' }),
      habit({ id: 'soon', reminderTime: '14:00' }),
    ]
    const n = nextUp(hs, settings, from)
    expect(n?.habit.id).toBe('soon')
    expect(n?.at).toEqual(new Date(2026, 11, 3, 14, 0))
  })

  it('is null when everything is off or paused', () => {
    expect(nextUp([habit({ reminderEnabled: false })], settings, from)).toBeNull()
    expect(nextUp([habit()], { ...settings, remindersEnabled: false }, from)).toBeNull()
    expect(nextUp([], settings, from)).toBeNull()
  })
})

describe('untilLabel', () => {
  const from = new Date(2026, 11, 3, 12, 0)
  const at = (h: number, m = 0, d = 3) => new Date(2026, 11, d, h, m)
  it('says minutes, hours and days', () => {
    expect(untilLabel(from, at(12, 0))).toBe('any moment now')
    expect(untilLabel(from, at(12, 1))).toBe('in 1 min')
    expect(untilLabel(from, at(12, 45))).toBe('in 45 min')
    expect(untilLabel(from, at(13, 0))).toBe('in 1 hr')
    expect(untilLabel(from, at(14, 0))).toBe('in 2 hrs')
    expect(untilLabel(from, at(14, 30))).toBe('in 2 hrs 30 min')
    expect(untilLabel(from, at(12, 0, 6))).toBe('in 3 days')
  })
})
