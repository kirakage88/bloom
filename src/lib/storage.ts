import { DEFAULT_SETTINGS, emptyData, type AppData } from './types'

/** Minimal key-value surface, satisfied by window.localStorage. */
export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

/**
 * The one persistence interface the app talks to. localStorage today; a
 * backend or IndexedDB implementation can replace it without touching pages.
 */
export interface BloomStorage {
  load(): AppData
  save(data: AppData): void
  clear(): void
  exportJson(): string
  /** Replaces stored data. Throws if the JSON is not valid Bloom data. */
  importJson(json: string): AppData
}

export const STORAGE_KEY = 'bloom:data'

export function createMemoryStore(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  }
}

/** localStorage when available, otherwise in-memory (private mode, blocked storage). */
export function browserStore(): KeyValueStore {
  try {
    const probe = '__bloom_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return createMemoryStore()
  }
}

function normalizeSettings(raw: unknown): AppData['settings'] {
  const settings = { ...DEFAULT_SETTINGS, ...((raw as object) ?? {}) }
  // 'pink' was the old default, before the theme picker existed; nobody chose it.
  if (settings.theme === 'pink') settings.theme = DEFAULT_SETTINGS.theme
  return settings
}

/** Validates unknown parsed JSON into AppData, filling defaults. */
export function normalize(raw: unknown): AppData {
  if (typeof raw !== 'object' || raw === null) throw new Error('Not a Bloom backup')
  const r = raw as Record<string, unknown>
  if (r.version !== 1) throw new Error('Unsupported Bloom data version')
  if (!Array.isArray(r.habits)) throw new Error('Backup is missing habits')
  if (typeof r.checkins !== 'object' || r.checkins === null) {
    throw new Error('Backup is missing check-ins')
  }
  return {
    ...emptyData(),
    version: 1,
    profile: (r.profile as AppData['profile']) ?? null,
    // Older saves have no per-habit reminder switch: default it on.
    habits: (r.habits as AppData['habits']).map((h) => ({ ...h, reminderEnabled: h.reminderEnabled ?? true })),
    checkins: r.checkins as AppData['checkins'],
    settings: normalizeSettings(r.settings),
    // Added later: older saves have neither.
    alarms: Array.isArray(r.alarms) ? (r.alarms as AppData['alarms']) : [],
    history: Array.isArray(r.history) ? (r.history as AppData['history']) : [],
  }
}

export function createStorage(kv: KeyValueStore): BloomStorage {
  const write = (data: AppData) => {
    try {
      kv.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Quota or blocked storage: keep the app usable for this session.
    }
  }
  return {
    load() {
      try {
        const text = kv.getItem(STORAGE_KEY)
        return text ? normalize(JSON.parse(text)) : emptyData()
      } catch {
        return emptyData()
      }
    },
    save: write,
    clear: () => kv.removeItem(STORAGE_KEY),
    exportJson() {
      const text = kv.getItem(STORAGE_KEY)
      return JSON.stringify(text ? JSON.parse(text) : emptyData(), null, 2)
    },
    importJson(json) {
      const data = normalize(JSON.parse(json))
      write(data)
      return data
    },
  }
}
