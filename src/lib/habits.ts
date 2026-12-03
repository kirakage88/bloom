import { addDays } from 'date-fns'
import { toKey } from './dates'
import { isDone, isScheduled } from './streaks'
import type { Checkins, Habit } from './types'

export type DayState = 'done' | 'missed' | 'pending' | 'off'

export interface WeekDot {
  key: string
  state: DayState
}

/**
 * The last seven days, oldest first, ending today. done = completed,
 * missed = scheduled and not done, pending = today and not done yet,
 * off = not scheduled (or before the habit was planted).
 */
export function lastSevenDays(habit: Habit, checkins: Checkins, today: Date): WeekDot[] {
  const todayK = toKey(today)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6)
    const key = toKey(date)
    let state: DayState
    if (!isScheduled(habit, date) || habit.createdAt > key) state = 'off'
    else if (isDone(habit, checkins, key)) state = 'done'
    else state = key === todayK ? 'pending' : 'missed'
    return { key, state }
  })
}

/** "5 of 6 scheduled days done", for screen readers. */
export function weekSummary(dots: WeekDot[]): string {
  const scheduled = dots.filter((d) => d.state !== 'off').length
  const done = dots.filter((d) => d.state === 'done').length
  return scheduled === 0 ? 'nothing scheduled' : `${done} of ${scheduled} scheduled days done`
}

export const activeHabits = (habits: Habit[]): Habit[] => habits.filter((h) => !h.archived)

/** Active habits whose name or note contains the query, in the folder (null = every folder). */
export function filterHabits(habits: Habit[], query: string, folder: string | null): Habit[] {
  const q = query.trim().toLowerCase()
  return activeHabits(habits).filter(
    (h) =>
      (folder === null || h.folder === folder) &&
      (q === '' || h.name.toLowerCase().includes(q) || h.note.toLowerCase().includes(q)),
  )
}

export interface FolderCount {
  folder: string
  count: number
}

/** Folders used by active habits, in order of first appearance, with counts. */
export function folderCounts(habits: Habit[]): FolderCount[] {
  const counts = new Map<string, number>()
  for (const h of activeHabits(habits)) counts.set(h.folder, (counts.get(h.folder) ?? 0) + 1)
  return [...counts].map(([folder, count]) => ({ folder, count }))
}

const KNOWN_FOLDER_COLORS: Record<string, string> = {
  health: '#CFE0FF',
  'self-care': '#F4A6C6',
  study: '#FFE6A8',
  'glow-up': '#E4D4FF',
}
const EXTRA_FOLDER_COLORS = ['#C9F0DC', '#FFD9C2', '#F7BCD3', '#CFE0FF', '#FFE6A8', '#E4D4FF']

/** Ribbon color for a folder: the design's four keep theirs, others get a stable pick. */
export function folderColor(folder: string): string {
  const name = folder.trim().toLowerCase()
  if (KNOWN_FOLDER_COLORS[name]) return KNOWN_FOLDER_COLORS[name]
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return EXTRA_FOLDER_COLORS[hash % EXTRA_FOLDER_COLORS.length]
}
