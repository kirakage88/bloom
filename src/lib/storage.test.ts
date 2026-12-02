import { createMemoryStore, createStorage, STORAGE_KEY } from './storage'
import { emptyData } from './types'

describe('storage', () => {
  it('returns empty data when nothing is stored', () => {
    expect(createStorage(createMemoryStore()).load()).toEqual(emptyData())
  })

  it('round-trips saved data', () => {
    const s = createStorage(createMemoryStore())
    const data = { ...emptyData(), profile: { name: 'Mochi', pinHash: null } }
    s.save(data)
    expect(s.load().profile?.name).toBe('Mochi')
  })

  it('falls back to empty data when stored JSON is corrupt', () => {
    const kv = createMemoryStore()
    kv.setItem(STORAGE_KEY, '{not json')
    expect(createStorage(kv).load()).toEqual(emptyData())
  })

  it('exports and imports a backup', () => {
    const a = createStorage(createMemoryStore())
    a.save({ ...emptyData(), profile: { name: 'Bun', pinHash: null } })
    const b = createStorage(createMemoryStore())
    expect(b.importJson(a.exportJson()).profile?.name).toBe('Bun')
    expect(b.load().profile?.name).toBe('Bun')
  })

  it('rejects an invalid backup without touching stored data', () => {
    const s = createStorage(createMemoryStore())
    s.save({ ...emptyData(), profile: { name: 'Keep', pinHash: null } })
    expect(() => s.importJson('{"version":2}')).toThrow()
    expect(() => s.importJson('nope')).toThrow()
    expect(s.load().profile?.name).toBe('Keep')
  })

  it('fills missing settings with defaults on import', () => {
    const s = createStorage(createMemoryStore())
    const data = s.importJson('{"version":1,"habits":[],"checkins":{},"settings":{"confetti":true}}')
    expect(data.settings.confetti).toBe(true)
    expect(data.settings.tone).toBe('bestie')
  })
})
