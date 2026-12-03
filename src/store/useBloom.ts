import { create } from 'zustand'
import { systemClock } from '../lib/dates'
import { emitHabitDone } from '../lib/celebrate'
import { freezeWindowPatch } from '../lib/freezes'
import { demoData } from '../lib/seed'
import { toggledCount } from '../lib/detail'
import { appendHistory, historyEntry } from '../lib/history'
import { addAmount, nextCount } from '../lib/streaks'
import { browserStore, createMemoryStore, createStorage } from '../lib/storage'
import {
  emptyData,
  type Alarm,
  type AppData,
  type Habit,
  type HistoryEntry,
  type Profile,
  type Settings,
} from '../lib/types'

/** `?demo` loads sample data into memory only. Nothing is written to localStorage. */
export const isDemo = (): boolean =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('demo')

const storage = createStorage(isDemo() ? createMemoryStore() : browserStore())

interface BloomState extends AppData {
  /** In memory only: a profile with a PIN starts locked on every launch. */
  unlocked: boolean
  /** Creates the local profile and unlocks it. */
  createProfile: (name: string, pinHash: string | null) => void
  unlock: () => void
  lock: () => void
  /** Optimistic: state updates first, persistence follows. Adds one check-in; at the goal it clears. */
  tapHabit: (habitId: string, dateKey: string, goal: number, step?: number) => void
  /** Clears today's progress on a habit. */
  resetHabit: (habitId: string, dateKey: string) => void
  /** Adds a custom amount toward today's goal (capped at the goal). */
  logAmount: (habitId: string, dateKey: string, goal: number, amount: number) => void
  addHabit: (habit: Habit) => void
  /** Replaces a habit (same id) with an edited copy. */
  updateHabit: (habit: Habit) => void
  /** Removes a habit and all of its check-ins. */
  deleteHabit: (habitId: string) => void
  /** Fixes a past day: a finished day is cleared, anything else is marked fully done. */
  toggleDay: (habitId: string, dateKey: string, goal: number) => void
  setReminderEnabled: (habitId: string, on: boolean) => void
  /** Archiving pauses a habit without deleting its history. */
  setArchived: (habitId: string, archived: boolean) => void
  addAlarm: (alarm: Alarm) => void
  /** Replaces an alarm (same id) with an edited copy. */
  updateAlarm: (alarm: Alarm) => void
  deleteAlarm: (alarmId: string) => void
  setAlarmEnabled: (alarmId: string, on: boolean) => void
  /** Appends to the history, keeping only the latest entries. */
  addHistory: (entry: HistoryEntry) => void
  clearHistory: () => void
  setProfile: (profile: Profile | null) => void
  updateSettings: (patch: Partial<Settings>) => void
  replaceAll: (data: AppData) => void
  wipe: () => void
}

const initial = (): AppData => (isDemo() ? demoData(systemClock()) : storage.load())

const start = initial()

export const useBloom = create<BloomState>((set, get) => {
  /**
   * Sets a day's count (0 clears it) and writes a history entry when the habit goes from not done
   * to done or back. Part-way progress is not history.
   */
  const commitDay = (habitId: string, dateKey: string, goal: number, next: number, cheer = false) => {
    const day = { ...(get().checkins[habitId] ?? {}) }
    const was = (day[dateKey] ?? 0) >= goal
    if (next === 0) delete day[dateKey]
    else day[dateKey] = next
    const is = next >= goal
    set({
      checkins: { ...get().checkins, [habitId]: day },
      history:
        was === is
          ? get().history
          : appendHistory(
              get().history,
              historyEntry(is ? 'checked' : 'unchecked', new Date(), { habitId, detail: dateKey }),
            ),
    })
    // Only a fresh finish from a tap celebrates, not fixing a past day or clearing one.
    if (cheer && !was && is) emitHabitDone()
  }

  const countOn = (habitId: string, dateKey: string) => get().checkins[habitId]?.[dateKey] ?? 0

  return {
    ...start,
    unlocked: !start.profile?.pinHash,

    createProfile: (name, pinHash) =>
      set({ profile: { name, pinHash, createdAt: new Date().toISOString() }, unlocked: true }),
    unlock: () => set({ unlocked: true }),
    lock: () => set({ unlocked: !get().profile?.pinHash }),

    tapHabit: (habitId, dateKey, goal, step = 1) =>
      commitDay(habitId, dateKey, goal, nextCount(countOn(habitId, dateKey), goal, step), true),
    resetHabit: (habitId, dateKey) => {
      const goal = get().habits.find((h) => h.id === habitId)?.dailyGoal ?? 1
      commitDay(habitId, dateKey, goal, 0)
    },
    logAmount: (habitId, dateKey, goal, amount) =>
      commitDay(habitId, dateKey, goal, addAmount(countOn(habitId, dateKey), goal, amount), true),
    addHabit: (habit) =>
      set({
        habits: [...get().habits, habit],
        history: appendHistory(get().history, historyEntry('planted', new Date(), { habitId: habit.id })),
      }),
    updateHabit: (habit) => set({ habits: get().habits.map((h) => (h.id === habit.id ? habit : h)) }),
    deleteHabit: (habitId) => {
      const checkins = { ...get().checkins }
      delete checkins[habitId]
      set({ habits: get().habits.filter((h) => h.id !== habitId), checkins })
    },
    toggleDay: (habitId, dateKey, goal) =>
      commitDay(habitId, dateKey, goal, toggledCount(countOn(habitId, dateKey), goal)),
    setArchived: (habitId, archived) =>
      set({
        habits: get().habits.map((h) => (h.id === habitId ? { ...h, archived } : h)),
        history: archived
          ? appendHistory(get().history, historyEntry('archived', new Date(), { habitId }))
          : get().history,
      }),
    setReminderEnabled: (habitId, on) =>
      set({ habits: get().habits.map((h) => (h.id === habitId ? { ...h, reminderEnabled: on } : h)) }),
    addAlarm: (alarm) => set({ alarms: [...get().alarms, alarm] }),
    updateAlarm: (alarm) => set({ alarms: get().alarms.map((a) => (a.id === alarm.id ? alarm : a)) }),
    deleteAlarm: (alarmId) => set({ alarms: get().alarms.filter((a) => a.id !== alarmId) }),
    setAlarmEnabled: (alarmId, on) =>
      set({ alarms: get().alarms.map((a) => (a.id === alarmId ? { ...a, enabled: on } : a)) }),
    addHistory: (entry) => set({ history: appendHistory(get().history, entry) }),
    clearHistory: () => set({ history: [] }),
    setProfile: (profile) => set({ profile }),
    updateSettings: (patch) => {
      const current = get().settings
      // Flipping auto-freeze also records the days it was on (see lib/freezes.ts).
      const full =
        patch.autoStreakFreeze !== undefined && patch.autoStreakFreeze !== current.autoStreakFreeze
          ? { ...patch, ...freezeWindowPatch(current, patch.autoStreakFreeze, new Date()) }
          : patch
      set({ settings: { ...current, ...full } })
    },
    replaceAll: (data) => set({ ...data }),
    wipe: () => {
      storage.clear()
      set({ ...emptyData(), unlocked: true })
    },
  }
})

// Persist every change to the single storage interface.
useBloom.subscribe((s) => {
  storage.save({
    version: 1,
    profile: s.profile,
    habits: s.habits,
    checkins: s.checkins,
    settings: s.settings,
    alarms: s.alarms,
    history: s.history,
  })
})

export { storage }
