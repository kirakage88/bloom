import { create } from 'zustand'
import { systemClock } from '../lib/dates'
import { demoData } from '../lib/seed'
import { browserStore, createMemoryStore, createStorage } from '../lib/storage'
import { emptyData, type AppData, type Profile, type Settings } from '../lib/types'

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
  /** Optimistic: state updates first, persistence follows. */
  toggleCheckin: (habitId: string, dateKey: string, goal: number) => void
  setProfile: (profile: Profile | null) => void
  updateSettings: (patch: Partial<Settings>) => void
  replaceAll: (data: AppData) => void
  wipe: () => void
}

const initial = (): AppData => (isDemo() ? demoData(systemClock()) : storage.load())

const start = initial()

export const useBloom = create<BloomState>((set, get) => ({
  ...start,
  unlocked: !start.profile?.pinHash,

  createProfile: (name, pinHash) => set({ profile: { name, pinHash }, unlocked: true }),
  unlock: () => set({ unlocked: true }),
  lock: () => set({ unlocked: !get().profile?.pinHash }),

  toggleCheckin: (habitId, dateKey, goal) => {
    const day = { ...(get().checkins[habitId] ?? {}) }
    if ((day[dateKey] ?? 0) >= goal) delete day[dateKey]
    else day[dateKey] = goal
    set({ checkins: { ...get().checkins, [habitId]: day } })
  },
  setProfile: (profile) => set({ profile }),
  updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
  replaceAll: (data) => set({ ...data }),
  wipe: () => {
    storage.clear()
    set({ ...emptyData(), unlocked: true })
  },
}))

// Persist every change to the single storage interface.
useBloom.subscribe((s) => {
  storage.save({
    version: 1,
    profile: s.profile,
    habits: s.habits,
    checkins: s.checkins,
    settings: s.settings,
  })
})

export { storage }
