import type { Alarm, Habit } from './types'
import { isWidgetKind, recentGrid, todayList, upcomingAlarms, widgetTap } from './widgets'

// Monday 7 December 2026, 10:00.
const NOW = new Date(2026, 11, 7, 10, 0)

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id, name: id, emoji: '🌸', color: '#F4A6C6', folder: 'self-care', days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null, reminderEnabled: true, dailyGoal: 1, note: '', archived: false, createdAt: '2026-01-01',
  ...over,
})

const alarm = (id: string, over: Partial<Alarm> = {}): Alarm => ({
  id, label: id, habitId: null, kind: 'recurring', date: null, time: '12:00', days: [0, 1, 2, 3, 4, 5, 6],
  enabled: true, sound: null, snoozeMinutes: 5, createdAt: new Date(2026, 0, 1).toISOString(),
  ...over,
})

describe('widget logic', () => {
  it('knows its four kinds', () => {
    expect(['garden', 'streak', 'today', 'alarms'].every(isWidgetKind)).toBe(true)
    expect(isWidgetKind('clock')).toBe(false)
    expect(isWidgetKind(null)).toBe(false)
  })

  it("lists today's habits with their progress", () => {
    const habits = [habit('water', { dailyGoal: 8 }), habit('sundays', { days: [0] }), habit('old', { archived: true }), habit('read')]
    const rows = todayList(habits, { water: { '2026-12-07': 3 }, read: { '2026-12-07': 1 } }, NOW)
    expect(rows.map((r) => [r.habit.id, r.count, r.done])).toEqual([['water', 3, false], ['read', 1, true]])
  })

  it('lists the next alarms soonest first, skipping switched-off ones', () => {
    const alarms = [alarm('noon'), alarm('off', { enabled: false }), alarm('early', { time: '07:00' }), alarm('soon', { time: '10:30' })]
    expect(upcomingAlarms(alarms, NOW, 3).map((n) => n.alarm.id)).toEqual(['soon', 'noon', 'early'])
  })

  it('builds Sunday-first weeks of streak levels ending with this week', () => {
    const grid = recentGrid([habit('read')], { read: { '2026-12-07': 1 } }, new Set(['2026-12-06']), NOW, 3)
    expect(grid).toHaveLength(3)
    expect(grid[2][0]).toMatchObject({ key: '2026-12-06', level: 0, frozen: true })
    expect(grid[2][1]).toMatchObject({ key: '2026-12-07', level: 4, future: false })
    expect(grid[2][2].future).toBe(true)
  })

  it('turns a tap from a widget into a check-off for today', () => {
    const study = habit('study', { dailyGoal: 60, step: 15 })
    expect(widgetTap([study], {}, 'study', NOW)).toEqual({ key: '2026-12-07', goal: 60, step: 15 })
    // A finished one-tap habit can be unticked.
    expect(widgetTap([habit('read')], { read: { '2026-12-07': 1 } }, 'read', NOW)).not.toBeNull()
  })

  it('ignores taps that could lose progress or make no sense', () => {
    const full = { water: { '2026-12-07': 8 } }
    expect(widgetTap([habit('water', { dailyGoal: 8 })], full, 'water', NOW)).toBeNull()
    expect(widgetTap([habit('old', { archived: true })], {}, 'old', NOW)).toBeNull()
    expect(widgetTap([habit('sundays', { days: [0] })], {}, 'sundays', NOW)).toBeNull()
    expect(widgetTap([], {}, 'gone', NOW)).toBeNull()
  })
})
