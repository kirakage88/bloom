import { toKey } from './dates'
import { filterHabits, folderColor, folderCounts, lastSevenDays, weekSummary } from './habits'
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

const doneOn = (id: string, offsets: number[]): Checkins => ({
  [id]: Object.fromEntries(offsets.map((o) => [toKey(new Date(2026, 11, 3 - o)), 1])),
})

describe('lastSevenDays', () => {
  it('returns seven days, oldest first, ending today', () => {
    const dots = lastSevenDays(habit('a'), {}, TODAY)
    expect(dots).toHaveLength(7)
    expect(dots[0].key).toBe('2026-11-27')
    expect(dots[6].key).toBe('2026-12-03')
  })

  it('marks done, missed and pending (today not done yet)', () => {
    const dots = lastSevenDays(habit('a'), doneOn('a', [1, 2, 4]), TODAY)
    expect(dots.map((d) => d.state)).toEqual(['missed', 'missed', 'done', 'missed', 'done', 'done', 'pending'])
  })

  it('shows today as done once it is done', () => {
    expect(lastSevenDays(habit('a'), doneOn('a', [0]), TODAY)[6].state).toBe('done')
  })

  it('marks unscheduled days and days before the habit existed as off', () => {
    const mwf = habit('p', { days: [1, 3, 5] }) // Thu is not scheduled
    expect(lastSevenDays(mwf, {}, TODAY)[6].state).toBe('off')
    const fresh = habit('n', { createdAt: '2026-12-02' })
    const states = lastSevenDays(fresh, {}, TODAY).map((d) => d.state)
    expect(states.slice(0, 5)).toEqual(['off', 'off', 'off', 'off', 'off'])
    expect(states.slice(5)).toEqual(['missed', 'pending'])
  })

  it('summarises for screen readers', () => {
    expect(weekSummary(lastSevenDays(habit('a'), doneOn('a', [1, 2, 4]), TODAY))).toBe('3 of 7 scheduled days done')
    expect(weekSummary(lastSevenDays(habit('x', { days: [] }), {}, TODAY))).toBe('nothing scheduled')
  })
})

describe('filterHabits', () => {
  const habits = [
    habit('water', { folder: 'health', note: 'every 2 hrs' }),
    habit('skincare', { folder: 'self-care', note: 'cleanse, tone, SPF' }),
    habit('journal', { folder: 'self-care', note: '3 things' }),
    habit('old', { folder: 'health', archived: true }),
  ]

  it('never includes archived habits', () => {
    expect(filterHabits(habits, '', null).map((h) => h.id)).toEqual(['water', 'skincare', 'journal'])
  })

  it('filters by folder', () => {
    expect(filterHabits(habits, '', 'self-care').map((h) => h.id)).toEqual(['skincare', 'journal'])
  })

  it('searches name and note without caring about case or spaces around it', () => {
    expect(filterHabits(habits, '  WATER ', null).map((h) => h.id)).toEqual(['water'])
    expect(filterHabits(habits, 'spf', null).map((h) => h.id)).toEqual(['skincare'])
  })

  it('combines search and folder', () => {
    expect(filterHabits(habits, 'things', 'health')).toEqual([])
    expect(filterHabits(habits, 'things', 'self-care').map((h) => h.id)).toEqual(['journal'])
  })
})

describe('folderCounts', () => {
  it('counts active habits per folder in order of first appearance', () => {
    const habits = [
      habit('a', { folder: 'self-care' }),
      habit('b', { folder: 'health' }),
      habit('c', { folder: 'self-care' }),
      habit('d', { folder: 'health', archived: true }),
      habit('e', { folder: 'books' }),
    ]
    expect(folderCounts(habits)).toEqual([
      { folder: 'self-care', count: 2 },
      { folder: 'health', count: 1 },
      { folder: 'books', count: 1 },
    ])
  })
})

describe('folderColor', () => {
  it('keeps the design colors for the four known folders', () => {
    expect(folderColor('health')).toBe('#CFE0FF')
    expect(folderColor('Self-Care')).toBe('#F4A6C6')
    expect(folderColor('study')).toBe('#FFE6A8')
    expect(folderColor('glow-up')).toBe('#E4D4FF')
  })

  it('gives other folders a stable palette color', () => {
    expect(folderColor('books')).toBe(folderColor('books'))
    expect(folderColor('books')).toMatch(/^#[0-9A-F]{6}$/)
  })
})
