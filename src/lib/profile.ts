import { format } from 'date-fns'
import { badgeShelf } from './badges'
import { hashPin, isValidPin, verifyPin } from './pin'
import { normalize } from './storage'
import { overallStreak } from './streaks'
import type { AppData, Checkins, DateKey, Habit, Profile } from './types'

export const MAX_NAME_LENGTH = 30

/** Mochi's background colors. The first is the default. */
export const AVATAR_COLORS = [
  { label: 'sky', hex: '#CFE0FF' },
  { label: 'pink', hex: '#FBD3E3' },
  { label: 'butter', hex: '#FFE6A8' },
  { label: 'lilac', hex: '#E4D4FF' },
  { label: 'mint', hex: '#CDEFD9' },
]

export const THEMES = [
  { key: 'sky', label: 'sky + pink', swatches: ['#CFE0FF', '#F4A6C6', '#7C98E4'] },
  { key: 'pink', label: 'strawberry milk', swatches: ['#FFE0EC', '#F4A6C6', '#C93A72'] },
  { key: 'lilac', label: 'lavender dream', swatches: ['#EFE6FF', '#C9B3F2', '#F4A6C6'] },
]

export const cleanName = (text: string): string => text.trim().slice(0, MAX_NAME_LENGTH)

/** "Oct 2026": from when the profile was made, else the first habit, else this month. */
export function bloomingSince(profile: Profile | null, habits: Habit[], now: Date): string {
  const first = habits.map((h) => h.createdAt).sort()[0]
  const when = profile?.createdAt ? new Date(profile.createdAt) : first ? new Date(`${first}T12:00:00`) : now
  return format(Number.isNaN(when.getTime()) ? now : when, 'MMM yyyy')
}

export interface ProfileStats {
  streak: number
  habits: number
  badges: number
}

export function profileStats(
  habits: Habit[],
  checkins: Checkins,
  now: Date,
  frozen: ReadonlySet<DateKey> = new Set(),
): ProfileStats {
  return {
    streak: overallStreak(habits, checkins, now, frozen),
    habits: habits.filter((h) => !h.archived).length,
    badges: badgeShelf(habits, checkins, now, frozen).filter((b) => b.earned).length,
  }
}

export type PinResult = { ok: true; pinHash: string | null } | { ok: false; error: string }

/**
 * Sets, changes or removes the PIN. When one is set, the current PIN must match first.
 * `next` of null removes it. A privacy lock only, not real security.
 */
export async function updatePin(stored: string | null, current: string, next: string | null): Promise<PinResult> {
  if (stored && !(await verifyPin(current, stored))) return { ok: false, error: 'that isn’t your current PIN' }
  if (next === null) return { ok: true, pinHash: null }
  if (!isValidPin(next)) return { ok: false, error: 'a PIN is 4 to 6 digits' }
  return { ok: true, pinHash: await hashPin(next) }
}

/** The backup file: everything on this device except the in-memory unlocked flag. */
export const serializeBackup = (data: AppData): string =>
  JSON.stringify(
    {
      version: 1,
      profile: data.profile,
      habits: data.habits,
      checkins: data.checkins,
      settings: data.settings,
      alarms: data.alarms,
      history: data.history,
    },
    null,
    2,
  )

export const backupFileName = (now: Date): string => `bloom-backup-${format(now, 'yyyy-MM-dd')}.json`

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export type BackupResult = { ok: true; data: AppData; summary: string } | { ok: false; error: string }

/** Reads a backup file's text. Nothing is changed until the person confirms. */
export function parseBackup(text: string): BackupResult {
  try {
    const data = normalize(JSON.parse(text))
    return {
      ok: true,
      data,
      summary: `${plural(data.habits.length, 'habit')}, ${plural(data.alarms.length, 'alarm')}`,
    }
  } catch {
    return { ok: false, error: 'that doesn’t look like a Bloom backup' }
  }
}
