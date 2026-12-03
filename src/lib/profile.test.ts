import { backupFileName, bloomingSince, cleanName, parseBackup, profileStats, serializeBackup, updatePin } from './profile'
import { hashPin, verifyPin } from './pin'
import { normalize } from './storage'
import { DEFAULT_SETTINGS, emptyData, type Habit } from './types'

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: false,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-10-05',
  ...over,
})

// Thursday 3 December 2026.
const NOW = new Date(2026, 11, 3, 10)

describe('names', () => {
  it('trims and limits the display name', () => {
    expect(cleanName('  Kira  ')).toBe('Kira')
    expect(cleanName('x'.repeat(50))).toHaveLength(30)
    expect(cleanName('   ')).toBe('')
  })
})

describe('bloomingSince', () => {
  it('uses when the profile was made, else the first habit, else this month', () => {
    expect(bloomingSince({ name: 'K', pinHash: null, createdAt: new Date(2026, 9, 12).toISOString() }, [], NOW)).toBe('Oct 2026')
    expect(bloomingSince({ name: 'K', pinHash: null }, [habit({ createdAt: '2026-08-20' }), habit({ createdAt: '2026-09-01' })], NOW)).toBe('Aug 2026')
    expect(bloomingSince({ name: 'K', pinHash: null }, [], NOW)).toBe('Dec 2026')
    expect(bloomingSince(null, [], NOW)).toBe('Dec 2026')
  })

  it('survives a broken date', () => {
    expect(bloomingSince({ name: 'K', pinHash: null, createdAt: 'nope' }, [], NOW)).toBe('Dec 2026')
  })
})

describe('profileStats', () => {
  it('counts the streak, active habits and earned badges', () => {
    const hs = [habit(), habit({ id: 'old', archived: true })]
    const days = Object.fromEntries(['2026-12-03', '2026-12-02', '2026-12-01'].map((k) => [k, 1]))
    const s = profileStats(hs, { water: days }, NOW)
    expect(s).toEqual({ streak: 3, habits: 1, badges: 0 })
  })

  it('is all zero for a brand new profile', () => {
    expect(profileStats([], {}, NOW)).toEqual({ streak: 0, habits: 0, badges: 0 })
  })
})

describe('updatePin', () => {
  it('sets a first PIN without asking for a current one', async () => {
    const r = await updatePin(null, '', '1234')
    expect(r.ok).toBe(true)
    if (r.ok) expect(await verifyPin('1234', r.pinHash!)).toBe(true)
  })

  it('needs the current PIN to change or remove it', async () => {
    const stored = await hashPin('1234')
    expect(await updatePin(stored, '0000', '5678')).toEqual({ ok: false, error: 'that isn’t your current PIN' })
    expect(await updatePin(stored, '', null)).toMatchObject({ ok: false })
    const changed = await updatePin(stored, '1234', '5678')
    expect(changed.ok && (await verifyPin('5678', changed.pinHash!))).toBe(true)
    expect(await updatePin(stored, '1234', null)).toEqual({ ok: true, pinHash: null })
  })

  it('rejects a PIN that is not 4 to 6 digits', async () => {
    expect(await updatePin(null, '', '12')).toEqual({ ok: false, error: 'a PIN is 4 to 6 digits' })
    expect(await updatePin(null, '', 'abcd')).toMatchObject({ ok: false })
    expect(await updatePin(null, '', '1234567')).toMatchObject({ ok: false })
  })
})

describe('backup', () => {
  it('round-trips everything, alarms and history included, without the unlocked flag', () => {
    const data = {
      ...emptyData(),
      profile: { name: 'Kira', pinHash: null },
      habits: [habit()],
      alarms: [
        { id: 'alarm-1', label: 'x', habitId: null, kind: 'once' as const, date: '2026-12-05', time: '08:00', days: [], enabled: true, sound: null, snoozeMinutes: 5, createdAt: '2026-12-01T00:00:00.000Z' },
      ],
      history: [{ id: 'h1', at: '2026-12-01T08:00:00.000Z', type: 'planted' as const, habitId: 'water' }],
    }
    const text = serializeBackup({ ...data, unlocked: true } as never)
    expect(JSON.parse(text)).not.toHaveProperty('unlocked')
    const r = parseBackup(text)
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.data).toEqual(normalize(JSON.parse(text)))
      expect(r.data.alarms).toHaveLength(1)
      expect(r.data.history[0].id).toBe('h1')
      expect(r.summary).toBe('1 habit, 1 alarm')
    }
  })

  it('rejects files that are not Bloom backups', () => {
    for (const text of ['nope', '{"version":2}', '{"version":1}', '[]', 'null']) {
      expect(parseBackup(text)).toEqual({ ok: false, error: 'that doesn’t look like a Bloom backup' })
    }
  })

  it('fills in missing settings and names the file by date', () => {
    const r = parseBackup('{"version":1,"habits":[],"checkins":{}}')
    expect(r.ok && r.data.settings).toEqual(DEFAULT_SETTINGS)
    expect(backupFileName(NOW)).toBe('bloom-backup-2026-12-03.json')
  })
})
