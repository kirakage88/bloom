import { buildYearGrid, monthLabels, toKey } from './dates'
import { greeting, heartWeek, progressMessage, weekRange } from './today'
import type { Checkins, Habit } from './types'

const TODAY = new Date(2026, 11, 3) // Thursday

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

const done = (c: Checkins, id: string, y: number, m: number, d: number): Checkins => ({
  ...c,
  [id]: { ...(c[id] ?? {}), [toKey(new Date(y, m, d))]: 1 },
})

describe('greeting', () => {
  it('follows the time of day', () => {
    expect(greeting(new Date(2026, 11, 3, 8))).toBe('good morning')
    expect(greeting(new Date(2026, 11, 3, 12))).toBe('good afternoon')
    expect(greeting(new Date(2026, 11, 3, 18))).toBe('good evening')
  })
})

describe('weekRange', () => {
  it('runs Sunday to Saturday around today', () => {
    expect(weekRange(TODAY)).toBe('NOV 29 TO DEC 5')
    expect(weekRange(new Date(2026, 10, 29))).toBe('NOV 29 TO DEC 5') // a Sunday starts its own week
    expect(weekRange(new Date(2026, 10, 28))).toBe('NOV 22 TO NOV 28') // the Saturday before
  })
})

describe('progressMessage', () => {
  it('is empty with no habits', () => {
    expect(progressMessage(0, 0)).toBe('')
  })

  it('matches the design for six habits', () => {
    const msgs = [0, 1, 2, 3, 4, 5, 6].map((n) => progressMessage(n, 6))
    expect(msgs[0]).toMatch(/fresh start/)
    expect(msgs[1]).toMatch(/cute start/)
    expect(msgs[2]).toMatch(/blooming/)
    expect(msgs[3]).toMatch(/halfway/)
    expect(msgs[4]).toMatch(/almost there/)
    expect(msgs[5]).toMatch(/one more/)
    expect(msgs[6]).toMatch(/all done/)
  })

  it('works for tiny and large lists', () => {
    expect(progressMessage(1, 1)).toMatch(/all done/)
    expect(progressMessage(1, 2)).toMatch(/one more/)
    expect(progressMessage(9, 10)).toMatch(/one more/)
  })
})

describe('heartWeek', () => {
  const habits = [habit('a'), habit('b')]

  it('lists Sunday to Saturday with today flagged', () => {
    const week = heartWeek(habits, {}, TODAY)
    expect(week.map((d) => d.letter).join('')).toBe('SMTWTFS')
    expect(week.map((d) => d.isToday)).toEqual([false, false, false, false, true, false, false])
  })

  it('marks full, partial, empty and future days', () => {
    let c: Checkins = {}
    c = done(c, 'a', 2026, 10, 30) // Mon: both
    c = done(c, 'b', 2026, 10, 30)
    c = done(c, 'a', 2026, 11, 1) // Tue: both
    c = done(c, 'b', 2026, 11, 1)
    c = done(c, 'a', 2026, 11, 3) // Thu (today): a only
    // Sun and Wed: nothing
    const s = heartWeek(habits, c, TODAY)
    expect(s.map((d) => d.state)).toEqual(['empty', 'full', 'full', 'empty', 'partial', 'future', 'future'])
    expect(s[4]).toMatchObject({ done: 1, total: 2 })
  })

  it('marks days with nothing scheduled', () => {
    const monOnly = [habit('a', { days: [1] })]
    const s = heartWeek(monOnly, {}, TODAY)
    expect(s[0].state).toBe('none') // Sunday
    expect(s[1].state).toBe('empty') // Monday, scheduled and missed
    expect(s[2].state).toBe('none')
  })
})

describe('monthLabels', () => {
  it('labels each month once, in order, without crowding', () => {
    const labels = monthLabels(buildYearGrid(TODAY))
    const names = labels.map((l) => l.label)
    expect(new Set(names).size).toBe(names.length)
    expect(names).toHaveLength(12)
    expect(names[0]).toBe('Dec') // the partial first month is dropped
    expect(labels.at(-1)).toEqual({ label: 'Nov', col: 48 }) // Nov 1, 2026 is a Sunday
    for (let i = 1; i < labels.length; i++) expect(labels[i].col - labels[i - 1].col).toBeGreaterThanOrEqual(3)
  })
})
