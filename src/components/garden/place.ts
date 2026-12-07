import { type Spot } from '../../lib/garden'
import { LAND } from './land'

/** Flowers shrink as the garden fills up (share of the island's width). */
export const sizeFor = (n: number) => (n <= 3 ? 32 : n <= 8 ? 24 : n <= 15 ? 18 : 14)

/** Where a spot lands on the drawing, as percentages. The hill lifts the middle. */
export function place({ u, v }: Spot) {
  const x = LAND.cx + u * LAND.rx
  const y = LAND.cy + v * LAND.ry - LAND.hill * Math.max(0, 1 - u * u - v * v)
  return { left: `${(x / LAND.width) * 100}%`, top: `${(y / LAND.height) * 100}%`, zIndex: Math.round(y) }
}
