import { addDays, format } from 'date-fns'
import { fromKey, toKey } from './dates'
import type { Alarm, DateKey, Habit, HistoryEntry, HistoryType } from './types'

export type HistoryFilter = 'all' | 'checkins' | 'alarms' | 'habits'

export const HISTORY_FILTERS: { key: HistoryFilter; label: string }[] = [
  { key: 'all', label: 'all' },
  { key: 'checkins', label: 'check-ins' },
  { key: 'alarms', label: 'alarms' },
  { key: 'habits', label: 'habits' },
]

const GROUP: Record<HistoryType, Exclude<HistoryFilter, 'all'>> = {
  checked: 'checkins',
  unchecked: 'checkins',
  planted: 'habits',
  archived: 'habits',
  'alarm-rang': 'alarms',
  'alarm-snoozed': 'alarms',
  'alarm-dismissed': 'alarms',
  'alarm-missed': 'alarms',
}

export const matchesFilter = (type: HistoryType, filter: HistoryFilter): boolean =>
  filter === 'all' || GROUP[type] === filter

export interface DayGroup {
  key: DateKey
  label: string
  entries: HistoryEntry[]
}

/** "today", "yesterday", else "Mon, Nov 30". */
function dayLabel(key: DateKey, now: Date): string {
  if (key === toKey(now)) return 'today'
  if (key === toKey(addDays(now, -1))) return 'yesterday'
  return format(fromKey(key), 'EEE, MMM d')
}

/** Newest first, one group per local calendar day (so midnight and DST never split or merge a day). */
export function groupByDay(history: HistoryEntry[], now: Date): DayGroup[] {
  const groups: DayGroup[] = []
  for (const e of newestFirst(history)) {
    const key = toKey(new Date(e.at))
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.entries.push(e)
    else groups.push({ key, label: dayLabel(key, now), entries: [e] })
  }
  return groups
}

export interface EntryText {
  /** A short symbol for the little badge beside the entry. */
  mark: string
  text: string
  /** Extra detail such as "for Dec 1" or "5 min". */
  tag?: string
}

const MARKS: Record<HistoryType, string> = {
  checked: '✓',
  unchecked: '↩',
  planted: '✿',
  archived: '☁',
  'alarm-rang': '♪',
  'alarm-snoozed': 'zz',
  'alarm-dismissed': '✕',
  'alarm-missed': '!',
}

/** What an entry says. A habit or alarm that has been deleted since is named as such. */
export function describeEntry(entry: HistoryEntry, habits: Habit[], alarms: Alarm[]): EntryText {
  const habit = habits.find((h) => h.id === entry.habitId)?.name ?? 'a deleted habit'
  const found = alarms.find((a) => a.id === entry.alarmId)
  const alarm = found ? found.label || 'alarm' : 'a deleted alarm'
  const mark = MARKS[entry.type]
  switch (entry.type) {
    case 'checked':
    case 'unchecked': {
      // The detail is the day it was for; show it only when that is not the day it happened.
      const forDay = entry.detail && entry.detail !== toKey(new Date(entry.at)) ? `for ${format(fromKey(entry.detail), 'MMM d')}` : undefined
      return { mark, text: `${entry.type} ${habit}`, tag: forDay }
    }
    case 'planted':
    case 'archived':
      return { mark, text: `${entry.type} ${habit}` }
    case 'alarm-rang':
      return { mark, text: `${alarm} rang` }
    case 'alarm-snoozed':
      return { mark, text: `${alarm} snoozed`, tag: entry.detail }
    case 'alarm-dismissed':
      return { mark, text: `${alarm} dismissed` }
    case 'alarm-missed':
      return { mark, text: `${alarm} missed`, tag: entry.detail }
  }
}

export const HISTORY_LIMIT = 2000

/** Adds an entry (oldest first) and keeps only the latest `limit`. */
export function appendHistory(history: HistoryEntry[], entry: HistoryEntry, limit = HISTORY_LIMIT): HistoryEntry[] {
  const next = [...history, entry]
  return next.length > limit ? next.slice(next.length - limit) : next
}

let counter = 0

/** A new entry stamped with `at`. The id is unique within this session and across reloads. */
export function historyEntry(
  type: HistoryType,
  at: Date,
  extra: Pick<HistoryEntry, 'habitId' | 'alarmId' | 'detail'> = {},
): HistoryEntry {
  counter += 1
  return { id: `${at.getTime().toString(36)}-${counter.toString(36)}`, at: at.toISOString(), type, ...extra }
}

/** Newest first. Entries with the same time keep the later one first. */
export const newestFirst = (history: HistoryEntry[]): HistoryEntry[] =>
  history
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.at < b.e.at ? 1 : a.e.at > b.e.at ? -1 : b.i - a.i))
    .map((x) => x.e)
