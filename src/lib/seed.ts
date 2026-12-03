import { addDays } from 'date-fns'
import { toKey } from './dates'
import { historyEntry } from './history'
import type { Alarm, AppData, Checkins, Habit, HistoryEntry, Weekday } from './types'
import { DEFAULT_SETTINGS } from './types'

/** Demo data only. Loaded when the URL has ?demo, never by default. */
const EVERY_DAY: Weekday[] = [0, 1, 2, 3, 4, 5, 6]

const DEMO_HABITS: Omit<Habit, 'createdAt' | 'reminderEnabled'>[] = [
  { id: 'water', name: 'drink 8 glasses', emoji: '💧', color: '#9DB6EC', folder: 'health', days: EVERY_DAY, reminderTime: '08:00', dailyGoal: 1, note: 'every 2 hrs', archived: false },
  { id: 'skincare', name: 'skincare routine', emoji: '🧴', color: '#F4A6C6', folder: 'self-care', days: EVERY_DAY, reminderTime: '21:00', dailyGoal: 1, note: 'cleanse, tone, SPF', archived: false },
  { id: 'journal', name: 'gratitude journal', emoji: '📓', color: '#FBD3E3', folder: 'self-care', days: EVERY_DAY, reminderTime: '21:00', dailyGoal: 1, note: '3 things', archived: false },
  { id: 'reading', name: 'read 20 pages', emoji: '📖', color: '#F28DB4', folder: 'study', days: EVERY_DAY, reminderTime: null, dailyGoal: 1, note: '', archived: false },
  { id: 'pilates', name: 'pilates / stretch', emoji: '🧘', color: '#C93A72', folder: 'health', days: [1, 3, 5], reminderTime: '07:00', dailyGoal: 1, note: '15 min', archived: false },
  { id: 'study', name: 'study session', emoji: '✏️', color: '#7C98E4', folder: 'study', days: [1, 2, 3, 4, 5], reminderTime: '14:00', dailyGoal: 1, note: '1 hr deep focus', archived: false },
  { id: 'hairoil', name: 'hair oil night', emoji: '✨', color: '#E4D4FF', folder: 'glow-up', days: [0], reminderTime: '21:00', dailyGoal: 1, note: 'glow-up', archived: false },
  { id: 'nosugar', name: 'no-sugar month', emoji: '🍬', color: '#FFE6A8', folder: 'health', days: EVERY_DAY, reminderTime: null, dailyGoal: 1, note: '', archived: true },
  { id: 'steps', name: '10k steps', emoji: '👟', color: '#CFE0FF', folder: 'health', days: EVERY_DAY, reminderTime: null, dailyGoal: 1, note: '', archived: true },
]

/** Deterministic pseudo-random so the demo looks the same every load. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function demoData(today: Date): AppData {
  const rand = rng(7)
  const habits: Habit[] = DEMO_HABITS.map((h) => ({
    ...h,
    reminderEnabled: true,
    createdAt: toKey(addDays(today, -200)),
  }))
  const checkins: Checkins = {}
  for (const h of habits) checkins[h.id] = {}
  for (let i = 200; i >= 0; i--) {
    const d = addDays(today, -i)
    for (const h of habits) {
      if (!h.days.includes(d.getDay() as Weekday)) continue
      // Recent days are mostly done so there is a visible streak.
      const p = i < 12 ? 0.9 : 0.6
      if (rand() < p) checkins[h.id][toKey(d)] = 1
    }
  }
  const alarms = demoAlarms(today)
  return {
    version: 1,
    profile: { name: 'Demo', pinHash: null },
    habits,
    checkins,
    settings: { ...DEFAULT_SETTINGS },
    alarms,
    history: demoHistory(today, habits, checkins, alarms),
  }
}

/** A week of sample history built from the demo check-ins, so /history?demo has something to show. */
function demoHistory(today: Date, habits: Habit[], checkins: Checkins, alarms: Alarm[]): HistoryEntry[] {
  const out: HistoryEntry[] = []
  const push = (type: HistoryEntry['type'], when: Date, extra: Parameters<typeof historyEntry>[2]) => {
    if (when <= today) out.push(historyEntry(type, when, extra))
  }
  for (let i = 6; i >= 0; i--) {
    const day = addDays(today, -i)
    const key = toKey(day)
    const at = (h: number, m: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m)
    habits.forEach((h, n) => {
      if (!h.archived && checkins[h.id]?.[key]) push('checked', at(8 + (n % 13), (n * 7) % 60), { habitId: h.id, detail: key })
    })
    for (const a of alarms) {
      if (a.kind !== 'recurring' || !a.days.includes(day.getDay() as Weekday)) continue
      const [hh, mm] = a.time.split(':').map(Number)
      const habitId = a.habitId ?? undefined
      push('alarm-rang', at(hh, mm), { alarmId: a.id, habitId })
      if ((i + a.id.length) % 3 === 0) {
        push('alarm-snoozed', at(hh, mm + 1), { alarmId: a.id, habitId, detail: `${a.snoozeMinutes} min` })
        push('alarm-dismissed', at(hh, mm + a.snoozeMinutes + 1), { alarmId: a.id, habitId })
      } else if (i === 3) {
        push('alarm-missed', at(hh, mm + 1), { alarmId: a.id, habitId, detail: 'not answered' })
      } else {
        push('alarm-dismissed', at(hh, mm + 1), { alarmId: a.id, habitId })
      }
    }
  }
  return out.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
}

function demoAlarms(today: Date): Alarm[] {
  const created = addDays(today, -30).toISOString()
  return [
    { id: 'alarm-1', label: 'wake up', habitId: null, kind: 'recurring', date: null, time: '06:45', days: [1, 2, 3, 4, 5], enabled: true, sound: null, snoozeMinutes: 5, createdAt: created },
    { id: 'alarm-2', label: 'pilates / stretch', habitId: 'pilates', kind: 'recurring', date: null, time: '07:00', days: [1, 3, 5], enabled: true, sound: 'bubble', snoozeMinutes: 10, createdAt: created },
    { id: 'alarm-3', label: 'call mom', habitId: null, kind: 'once', date: toKey(addDays(today, 1)), time: '18:30', days: [], enabled: true, sound: 'harp', snoozeMinutes: 5, createdAt: created },
  ]
}
