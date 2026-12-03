import { CHECK_NOTES, createSoundEngine, RING_INTERVAL_MS, SOUND_NOTES, type AudioContextLike } from './sounds'
import { notify, type NotifyApi } from './notify'
import { ALARM_SOUNDS } from './types'

function fakeContext(state = 'running') {
  const oscillators: { freq: number; type: string; start: number; stop: number }[] = []
  const gains: number[][] = []
  const ctx: AudioContextLike & { resumed: number } = {
    currentTime: 10,
    destination: {},
    state,
    resumed: 0,
    resume: () => {
      ctx.resumed++
      return Promise.resolve()
    },
    createOscillator: () => {
      const rec = { freq: 0, type: '', start: 0, stop: 0 }
      oscillators.push(rec)
      return {
        get type() {
          return rec.type
        },
        set type(v: string) {
          rec.type = v
        },
        frequency: {
          get value() {
            return rec.freq
          },
          set value(v: number) {
            rec.freq = v
          },
        },
        connect: vi.fn(),
        start: (t: number) => void (rec.start = t),
        stop: (t: number) => void (rec.stop = t),
      }
    },
    createGain: () => {
      const peaks: number[] = []
      gains.push(peaks)
      return {
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: (v: number) => peaks.push(v),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      }
    },
  }
  return { ctx, oscillators, gains }
}

describe('sound engine', () => {
  it('has a pattern for every alarm sound', () => {
    for (const s of ALARM_SOUNDS) expect(SOUND_NOTES[s].length).toBeGreaterThan(0)
  })

  it('plays every note of a sound, offset from now, scaled by the volume', () => {
    const { ctx, oscillators, gains } = fakeContext()
    const engine = createSoundEngine(() => ctx)
    expect(engine.preview('harp', 0.5)).toBe(true)
    expect(oscillators).toHaveLength(SOUND_NOTES.harp.length)
    expect(oscillators[0]).toMatchObject({ freq: SOUND_NOTES.harp[0].freq, type: 'triangle', start: 10 })
    expect(oscillators[1].start).toBeCloseTo(10 + SOUND_NOTES.harp[1].at)
    expect(gains[0][0]).toBeCloseTo(SOUND_NOTES.harp[0].gain * 0.5)
  })

  it('clamps the volume and is silent at zero', () => {
    const { ctx, gains } = fakeContext()
    const engine = createSoundEngine(() => ctx)
    engine.preview('chime', 5)
    expect(gains[0][0]).toBeCloseTo(SOUND_NOTES.chime[0].gain)
    engine.preview('chime', -1)
    expect(gains[SOUND_NOTES.chime.length][0]).toBe(0)
  })

  it('reports no audio when the browser has none, without throwing', () => {
    expect(createSoundEngine(() => null).preview('chime', 1)).toBe(false)
    expect(createSoundEngine(() => { throw new Error('blocked') }).preview('chime', 1)).toBe(false)
  })

  it('wakes a suspended context', () => {
    const { ctx } = fakeContext('suspended')
    createSoundEngine(() => ctx).preview('bell', 1)
    expect(ctx.resumed).toBe(1)
  })

  it('plays the soft check-off blip, and is silent without audio', () => {
    const { ctx, oscillators, gains } = fakeContext()
    expect(createSoundEngine(() => ctx).blip(0.5)).toBe(true)
    expect(oscillators).toHaveLength(CHECK_NOTES.length)
    expect(gains[0][0]).toBeCloseTo(CHECK_NOTES[0].gain * 0.5)
    expect(createSoundEngine(() => null).blip(1)).toBe(false)
  })

  it('rings on repeat until stopped', () => {
    vi.useFakeTimers()
    const { ctx, oscillators } = fakeContext()
    const engine = createSoundEngine(() => ctx)
    const stop = engine.ring('bubble', 1)
    const per = SOUND_NOTES.bubble.length
    expect(oscillators).toHaveLength(per)
    vi.advanceTimersByTime(RING_INTERVAL_MS * 2)
    expect(oscillators).toHaveLength(per * 3)
    stop()
    vi.advanceTimersByTime(RING_INTERVAL_MS * 3)
    expect(oscillators).toHaveLength(per * 3)
    vi.useRealTimers()
  })
})

describe('notify', () => {
  const api = (over: Partial<NotifyApi> = {}): NotifyApi & { shown: string[][] } => {
    const shown: string[][] = []
    return { supported: () => true, permission: () => 'granted', show: (t, b) => void shown.push([t, b]), shown, ...over }
  }

  it('shows a notification when allowed', () => {
    const a = api()
    expect(notify('wake up', 'time!', a)).toBe(true)
    expect(a.shown).toEqual([['wake up', 'time!']])
  })

  it('does nothing without permission or support', () => {
    const denied = api({ permission: () => 'denied' })
    expect(notify('x', 'y', denied)).toBe(false)
    expect(notify('x', 'y', api({ permission: () => 'default' }))).toBe(false)
    expect(notify('x', 'y', api({ supported: () => false }))).toBe(false)
    expect(denied.shown).toEqual([])
  })

  it('never throws when showing fails', () => {
    expect(notify('x', 'y', api({ show: () => { throw new Error('nope') } }))).toBe(false)
  })
})
