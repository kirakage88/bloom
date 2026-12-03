import type { AlarmSound } from './types'

/** One synthesized note: a pitch, when it starts and how long it rings. */
export interface Note {
  freq: number
  /** Seconds after the start of the pattern. */
  at: number
  dur: number
  type: 'sine' | 'triangle' | 'square'
  /** 0 to 1, before the volume. */
  gain: number
}

/** The sounds are made with the Web Audio API, so there are no audio files to ship or license. */
export const SOUND_NOTES: Record<AlarmSound, Note[]> = {
  chime: [
    { freq: 880, at: 0, dur: 0.6, type: 'sine', gain: 0.5 },
    { freq: 1318.5, at: 0.15, dur: 0.8, type: 'sine', gain: 0.4 },
  ],
  bell: [
    { freq: 659.3, at: 0, dur: 1.2, type: 'sine', gain: 0.5 },
    { freq: 1318.5, at: 0, dur: 0.9, type: 'triangle', gain: 0.25 },
    { freq: 1760, at: 0, dur: 0.5, type: 'sine', gain: 0.15 },
  ],
  bubble: [
    { freq: 520, at: 0, dur: 0.14, type: 'sine', gain: 0.5 },
    { freq: 780, at: 0.12, dur: 0.14, type: 'sine', gain: 0.5 },
    { freq: 1040, at: 0.24, dur: 0.2, type: 'sine', gain: 0.5 },
  ],
  harp: [
    { freq: 523.3, at: 0, dur: 0.6, type: 'triangle', gain: 0.5 },
    { freq: 659.3, at: 0.14, dur: 0.6, type: 'triangle', gain: 0.5 },
    { freq: 784, at: 0.28, dur: 0.6, type: 'triangle', gain: 0.5 },
    { freq: 1046.5, at: 0.42, dur: 0.8, type: 'triangle', gain: 0.5 },
  ],
  pixel: [
    { freq: 784, at: 0, dur: 0.1, type: 'square', gain: 0.25 },
    { freq: 988, at: 0.12, dur: 0.1, type: 'square', gain: 0.25 },
    { freq: 1318.5, at: 0.24, dur: 0.22, type: 'square', gain: 0.25 },
  ],
}

/** The soft blip when a habit is finished (the "cute sounds" switch): two quick, quiet notes. */
export const CHECK_NOTES: Note[] = [
  { freq: 988, at: 0, dur: 0.12, type: 'sine', gain: 0.35 },
  { freq: 1318.5, at: 0.08, dur: 0.22, type: 'sine', gain: 0.35 },
]

/** How often a ringing alarm repeats its sound. */
export const RING_INTERVAL_MS = 2000

/** The slice of the Web Audio API the engine uses, so tests can pass a fake. */
export interface ParamLike {
  setValueAtTime(value: number, time: number): unknown
  linearRampToValueAtTime(value: number, time: number): unknown
  exponentialRampToValueAtTime(value: number, time: number): unknown
}
export interface OscillatorLike {
  type: string
  frequency: { value: number }
  connect(dest: unknown): unknown
  start(time: number): void
  stop(time: number): void
}
export interface GainLike {
  gain: ParamLike
  connect(dest: unknown): unknown
}
export interface AudioContextLike {
  currentTime: number
  destination: unknown
  state?: string
  resume?(): Promise<void>
  createOscillator(): OscillatorLike
  createGain(): GainLike
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0))

export interface SoundEngine {
  /** Plays a sound once. Returns false when the browser has no audio. */
  preview(sound: AlarmSound, volume: number): boolean
  /** Rings (repeating) until the returned function is called. */
  ring(sound: AlarmSound, volume: number): () => void
  /** The soft check-off blip. Returns false when the browser has no audio. */
  blip(volume: number): boolean
  /**
   * Call from a tap: starts the audio engine silently so a later alarm is allowed to make sound
   * (iPhone blocks audio until the person has touched the page). Returns false without audio.
   */
  unlock(): boolean
}

export function createSoundEngine(
  makeContext: () => AudioContextLike | null,
  timers: Pick<typeof globalThis, 'setInterval' | 'clearInterval'> = globalThis,
): SoundEngine {
  let ctx: AudioContextLike | null | undefined

  const context = (): AudioContextLike | null => {
    if (ctx === undefined) {
      try {
        ctx = makeContext()
      } catch {
        ctx = null
      }
    }
    // Browsers keep audio suspended until the person has used the page.
    if (ctx && ctx.state === 'suspended') void ctx.resume?.()
    return ctx ?? null
  }

  const playNotes = (notes: Note[], volume: number): boolean => {
    const c = context()
    if (!c) return false
    const level = clamp01(volume)
    const t0 = c.currentTime
    for (const n of notes) {
      const osc = c.createOscillator()
      const amp = c.createGain()
      osc.type = n.type
      osc.frequency.value = n.freq
      const start = t0 + n.at
      amp.gain.setValueAtTime(0, start)
      amp.gain.linearRampToValueAtTime(n.gain * level, start + 0.01)
      amp.gain.exponentialRampToValueAtTime(0.0001, start + n.dur)
      osc.connect(amp)
      amp.connect(c.destination)
      osc.start(start)
      osc.stop(start + n.dur + 0.05)
    }
    return true
  }

  const playOnce = (sound: AlarmSound, volume: number) => playNotes(SOUND_NOTES[sound], volume)

  return {
    preview: playOnce,
    ring(sound, volume) {
      playOnce(sound, volume)
      const id = timers.setInterval(() => playOnce(sound, volume), RING_INTERVAL_MS)
      return () => timers.clearInterval(id)
    },
    blip: (volume) => playNotes(CHECK_NOTES, volume),
    unlock: () => playNotes([{ type: 'sine', freq: 440, at: 0, dur: 0.05, gain: 0 }], 1),
  }
}

/** The real engine, using the browser's AudioContext. */
export const soundEngine: SoundEngine = createSoundEngine(() => {
  const w = window as unknown as { AudioContext?: new () => AudioContextLike; webkitAudioContext?: new () => AudioContextLike }
  const Ctor = w.AudioContext ?? w.webkitAudioContext
  return Ctor ? new Ctor() : null
})
