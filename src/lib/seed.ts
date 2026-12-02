import { addDays } from 'date-fns'
import { toKey } from './dates'
import type { AppData, Checkins, Habit, Weekday } from './types'
import { DEFAULT_SETTINGS } from './types'

/** Demo data only. Loaded when the URL has ?demo, never by default. */
const EVERY_DAY: Weekday[] = [0, 1, 2, 3, 4, 5, 6]

const DEMO_HABITS: Omit<Habit, 'createdAt'>[] = [
  { id: 'water', name: 'water', emoji: '💧', color: '#9DB6EC', folder: 'health', days: EVERY_DAY, reminderTime: '09:00', dailyGoal: 1, note: '', archived: false },
  { id: 'skincare', name: 'skincare', emoji: '🧴', color: '#F4A6C6', folder: 'self-care', days: EVERY_DAY, reminderTime: '21:00', dailyGoal: 1, note: '', archived: false },
  { id: 'journal', name: 'journal', emoji: '📓', color: '#FBD3E3', folder: 'mind', days: EVERY_DAY, reminderTime: '21:30', dailyGoal: 1, note: '', archived: false },
  { id: 'reading', name: 'reading', emoji: '📖', color: '#F28DB4', folder: 'mind', days: EVERY_DAY, reminderTime: '20:00', dailyGoal: 1, note: '', archived: false },
  { id: 'pilates', name: 'pilates', emoji: '🧘', color: '#C93A72', folder: 'health', days: [1, 3, 5], reminderTime: '07:30', dailyGoal: 1, note: '', archived: false },
  { id: 'study', name: 'study', emoji: '✏️', color: '#7C98E4', folder: 'school', days: [1, 2, 3, 4, 5], reminderTime: '16:00', dailyGoal: 1, note: '', archived: false },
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
  const habits: Habit[] = DEMO_HABITS.map((h) => ({ ...h, createdAt: toKey(addDays(today, -200)) }))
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
  return {
    version: 1,
    profile: { name: 'Demo', pinHash: null },
    habits,
    checkins,
    settings: { ...DEFAULT_SETTINGS },
  }
}
