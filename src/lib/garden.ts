import { flowerFor, type Flower } from './detail'
import { habitLongestStreak, habitStreak } from './streaks'
import type { Checkins, Habit } from './types'

export interface GardenFlower {
  habit: Habit
  /** The habit's best streak, which decides how far its flower has grown. */
  best: number
  flower: Flower
}

/** One flower per active habit, in the order they were planted. Same rule as the habit's own page. */
export function flowerBed(habits: Habit[], checkins: Checkins, today: Date): GardenFlower[] {
  return habits
    .filter((h) => !h.archived)
    .map((habit) => {
      const best = Math.max(habitStreak(habit, checkins, today), habitLongestStreak(habit, checkins, today))
      return { habit, best, flower: flowerFor(best) }
    })
}

/** A place on the round land: -1..1 left to right (`u`) and back to front (`v`). */
export interface Spot {
  u: number
  v: number
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Where each of `n` flowers stands. Few flowers get a tidy arrangement; more of them follow a
 * sunflower spiral, which fills a circle evenly and gives the same garden every time.
 */
export function islandSpots(n: number): Spot[] {
  if (n === 1) return [{ u: 0, v: 0 }]
  if (n === 2) return [{ u: -0.35, v: 0 }, { u: 0.35, v: 0 }]
  return Array.from({ length: Math.max(0, n) }, (_, i) => {
    const r = 0.82 * Math.sqrt((i + 0.5) / n)
    const angle = i * GOLDEN_ANGLE
    return { u: r * Math.cos(angle), v: r * Math.sin(angle) }
  })
}
