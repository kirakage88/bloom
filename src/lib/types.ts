import type { WidgetKind } from './widgets'
/** yyyy-MM-dd in the user's local timezone. */
export type DateKey = string

/** 0 = Sunday ... 6 = Saturday (same as Date#getDay). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type FlowerKind = 'smile' | 'tulip' | 'rose'

export const ALARM_SOUNDS = ['chime', 'bell', 'bubble', 'harp', 'pixel'] as const
export type AlarmSound = (typeof ALARM_SOUNDS)[number]

/**
 * A standalone alarm the user sets, optionally linked to a habit. It rings at an exact time and
 * ignores quiet hours, because it was set on purpose.
 */
export interface Alarm {
  id: string
  label: string
  habitId: string | null
  kind: 'once' | 'recurring'
  /** One-time alarms only. */
  date: DateKey | null
  /** "HH:mm" 24h. */
  time: string
  /** Recurring alarms only. */
  days: Weekday[]
  enabled: boolean
  /** null means the default alarm sound from settings. */
  sound: AlarmSound | null
  snoozeMinutes: number
  /** ISO timestamp. Occurrences before this never count as missed. */
  createdAt: string
}

export type HistoryType =
  | 'checked'
  | 'unchecked'
  | 'planted'
  | 'archived'
  | 'alarm-rang'
  | 'alarm-snoozed'
  | 'alarm-dismissed'
  | 'alarm-missed'

export interface HistoryEntry {
  id: string
  /** ISO timestamp. */
  at: string
  type: HistoryType
  habitId?: string
  alarmId?: string
  detail?: string
}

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
  /** Per-habit reminder switch. Only matters when `reminderTime` is set. */
  reminderEnabled: boolean
  /** Check-ins needed in a day for the habit to count as done. */
  dailyGoal: number
  /** What the goal counts, like "glasses" or "min". Optional: older saves have none. */
  unit?: string
  /** How much one tap adds toward the goal. Optional: defaults to 1. */
  step?: number
  /** One tap finishes the habit for the day, whatever the goal is. */
  oneTap?: boolean
  /** Which flower the habit grows on its detail page. Optional: defaults to the smiling flower. */
  flower?: FlowerKind
  note: string
  archived: boolean
  createdAt: DateKey
}

/** habitId -> dateKey -> number of check-ins that day. */
export type Checkins = Record<string, Record<DateKey, number>>

export type ReminderTone = 'bestie' | 'calm' | 'hype' | 'boyfriend'

export interface Settings {
  confetti: boolean
  sounds: boolean
  autoStreakFreeze: boolean
  tone: ReminderTone
  /** "HH:mm". Quiet hours may cross midnight (e.g. 22:00 to 07:00). */
  quietStart: string
  quietEnd: string
  remindersEnabled: boolean
  /** Send reminders as browser notifications (needs the browser's permission). */
  notifications: boolean
  /** Default alarm sound, volume from 0 to 1, and snooze length for new alarms. */
  alarmSound: AlarmSound
  alarmVolume: number
  snoozeMinutes: number
  theme: string
  /** Desktop app only: launch at login, and keep running in the tray when the window closes. */
  startAtLogin: boolean
  closeToTray: boolean
  /** Desktop app only: which widgets are on the desktop, and whether they can be dragged. */
  widgets: WidgetKind[]
  widgetLocked: boolean
  /** Old stored count, no longer read: the balance is worked out from the check-ins (see lib/freezes.ts). */
  streakFreezes: number
  /** Days the auto-freeze switch was on: first day, and last day once it was turned off again. */
  freezeFrom?: DateKey
  freezeTo?: DateKey
}

export interface Profile {
  name: string
  /** SHA-256 hex of the optional PIN. A privacy lock only, not real security. */
  pinHash: string | null
  /** ISO timestamp of when the profile was made. Older saves have none. */
  createdAt?: string
  /** Background color behind Mochi on the Profile page. Optional: defaults to sky. */
  avatar?: string
}

export interface AppData {
  version: 1
  profile: Profile | null
  habits: Habit[]
  checkins: Checkins
  settings: Settings
  alarms: Alarm[]
  /** Oldest first, capped to the latest entries. */
  history: HistoryEntry[]
}

export const DEFAULT_SETTINGS: Settings = {
  confetti: false,
  sounds: false,
  autoStreakFreeze: false,
  tone: 'bestie',
  quietStart: '22:00',
  quietEnd: '07:00',
  remindersEnabled: true,
  notifications: false,
  alarmSound: 'chime',
  alarmVolume: 0.7,
  snoozeMinutes: 5,
  theme: 'sky',
  startAtLogin: false,
  closeToTray: false,
  widgets: [],
  widgetLocked: false,
  streakFreezes: 2,
}

export const emptyData = (): AppData => ({
  version: 1,
  profile: null,
  habits: [],
  checkins: {},
  settings: { ...DEFAULT_SETTINGS },
  alarms: [],
  history: [],
})
