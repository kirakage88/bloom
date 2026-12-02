import { inQuietHours, nextReminderTime, reminderGroup, reminderMessage } from './reminders'
import type { Habit } from './types'

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#9DB6EC',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: '09:00',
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
})

describe('reminderGroup and messages', () => {
  it('groups by time of day', () => {
    expect(reminderGroup('07:30')).toBe('morning')
    expect(reminderGroup('12:00')).toBe('afternoon')
    expect(reminderGroup('18:00')).toBe('night')
  })

  it('changes the message with the tone', () => {
    const msgs = (['bestie', 'calm', 'hype'] as const).map((t) => reminderMessage(t, 'journal'))
    expect(new Set(msgs).size).toBe(3)
    expect(msgs.every((m) => m.includes('journal'))).toBe(true)
  })
})
