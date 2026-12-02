/** yyyy-MM-dd in the user's local timezone. */
export type DateKey = string

/** 0 = Sunday ... 6 = Saturday (same as Date#getDay). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Habit {
  id: string
  name: string
  emoji: string
  /** Hex color from the palette, used for the habit's card accent. */
  color: string
  folder: string
  /** Scheduled weekdays. */
  days: Weekday[]
  /** "HH:mm" 24h, or null for no reminder. */
  reminderTime: string | null
  /** Check-ins needed in a day for the habit to count as done. */
  dailyGoal: number
  note: string
  archived: boolean
  createdAt: DateKey
}

/** habitId -> dateKey -> number of check-ins that day. */
export type Checkins = Record<string, Record<DateKey, number>>

export type ReminderTone = 'bestie' | 'calm' | 'hype'

export interface Settings {
  confetti: boolean
  sounds: boolean
  autoStreakFreeze: boolean
  tone: ReminderTone
  /** "HH:mm". Quiet hours may cross midnight (e.g. 22:00 to 07:00). */
  quietStart: string
  quietEnd: string
  remindersEnabled: boolean
  theme: string
}

export interface Profile {
  name: string
  /** SHA-256 hex of the optional PIN. A privacy lock only, not real security. */
  pinHash: string | null
}

export interface AppData {
  version: 1
  profile: Profile | null
  habits: Habit[]
  checkins: Checkins
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = {
  confetti: false,
  sounds: false,
  autoStreakFreeze: false,
  tone: 'bestie',
  quietStart: '22:00',
  quietEnd: '07:00',
  remindersEnabled: true,
  theme: 'pink',
}

export const emptyData = (): AppData => ({
  version: 1,
  profile: null,
  habits: [],
  checkins: {},
  settings: { ...DEFAULT_SETTINGS },
})
