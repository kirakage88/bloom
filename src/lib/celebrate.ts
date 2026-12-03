/**
 * A tiny event bus: the store says "a habit was just finished" and the Celebration component
 * (confetti and the soft blip, if their switches are on) listens. Keeps the store free of DOM and audio.
 */
type Listener = () => void

const listeners = new Set<Listener>()

export function onHabitDone(listener: Listener): () => void {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function emitHabitDone(): void {
  for (const l of [...listeners]) l()
}

/** How many confetti pieces a burst has, and the colors they use (the pink palette). */
export const CONFETTI_COUNT = 26
export const CONFETTI_COLORS = ['#F4A6C6', '#C93A72', '#FFE08A', '#9DB6EC', '#FBD3E3', '#7C98E4']

export interface ConfettiPiece {
  id: number
  color: string
  /** Where it flies to, in px from the center, and how far it spins. */
  dx: number
  dy: number
  rot: number
  delay: number
  round: boolean
}

/** Makes one burst. `random` is injectable so tests are exact. */
export function confettiBurst(startId: number, random: () => number = Math.random): ConfettiPiece[] {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => {
    const angle = (i / CONFETTI_COUNT) * Math.PI * 2 + random() * 0.4
    const dist = 90 + random() * 130
    return {
      id: startId + i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: Math.round(Math.cos(angle) * dist),
      // Bias downward a little, like it falls.
      dy: Math.round(Math.sin(angle) * dist + 50),
      rot: Math.round((random() - 0.5) * 720),
      delay: Math.round(random() * 90),
      round: i % 3 === 0,
    }
  })
}
