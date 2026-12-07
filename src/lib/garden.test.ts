import { flowerBed, islandSpots } from './garden'
import type { Checkins, Habit } from './types'

const TODAY = new Date(2026, 11, 7, 10, 0)

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id,
  name: id,
  emoji: '🌸',
  color: '#F4A6C6',
  folder: 'self-care',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: true,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
  ...over,
})

/** `n` check-ins on consecutive days ending on the given November day. */
const run = (n: number, lastDay: number) =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => {
      const d = new Date(2026, 10, lastDay - i)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      return [key, 1]
    }),
  )

describe('flowerBed', () => {
  it('grows one flower for each active habit, in planting order', () => {
    const bed = flowerBed([habit('b'), habit('old', { archived: true }), habit('a')], {}, TODAY)
    expect(bed.map((f) => f.habit.id)).toEqual(['b', 'a'])
  })

  it('takes each flower stage from that habit best streak, even after it broke', () => {
    const checkins: Checkins = { seven: run(7, 10), month: run(30, 30), new: run(6, 30) }
    const bed = flowerBed([habit('new'), habit('seven'), habit('month')], checkins, TODAY)
    expect(bed.map((f) => [f.habit.id, f.best, f.flower.stage])).toEqual([
      ['new', 6, 'sprout'],
      ['seven', 7, 'bud'],
      ['month', 30, 'bloom'],
    ])
  })

  it('is empty with no habits', () => {
    expect(flowerBed([], {}, TODAY)).toEqual([])
  })
})

describe('islandSpots', () => {
  it('puts a single flower in the middle', () => {
    expect(islandSpots(1)).toEqual([{ u: 0, v: 0 }])
  })

  it('puts two flowers side by side', () => {
    const [a, b] = islandSpots(2)
    expect(a.u).toBeCloseTo(-b.u)
    expect(a.v).toBe(b.v)
  })

  it.each([3, 7, 20, 40])('keeps %i flowers on the land and apart from each other', (n) => {
    const spots = islandSpots(n)
    expect(spots).toHaveLength(n)
    for (const s of spots) expect(Math.hypot(s.u, s.v)).toBeLessThanOrEqual(0.85)
    const closest = Math.min(
      ...spots.flatMap((a, i) => spots.slice(i + 1).map((b) => Math.hypot(a.u - b.u, a.v - b.v))),
    )
    expect(closest).toBeGreaterThan(0.8 / Math.sqrt(n))
  })

  it('has no spots for no flowers', () => {
    expect(islandSpots(0)).toEqual([])
  })
})
