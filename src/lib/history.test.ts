import { appendHistory, describeEntry, groupByDay, historyEntry, HISTORY_FILTERS, matchesFilter, newestFirst } from './history'
import type { Alarm, Habit, HistoryEntry, HistoryType } from './types'

// Thursday 3 December 2026, 10:00 local.
const NOW = new Date(2026, 11, 3, 10, 0)

const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min)
const entry = (id: string, when: Date, type: HistoryType = 'checked', extra: Partial<HistoryEntry> = {}): HistoryEntry => ({
  id,
  at: when.toISOString(),
  type,
  ...extra,
})

const habit = { id: 'water', name: 'drink water' } as Habit
const alarm = { id: 'a1', label: 'wake up' } as Alarm

describe('capping and order', () => {
  it('keeps only the latest entries', () => {
    let h: HistoryEntry[] = []
    for (let i = 0; i < 5; i++) h = appendHistory(h, entry(`e${i}`, at(2026, 12, 1, 8, i)), 3)
    expect(h.map((e) => e.id)).toEqual(['e2', 'e3', 'e4'])
  })

  it('lists newest first, the later entry first when times match', () => {
    const t = at(2026, 12, 2)
    const out = newestFirst([entry('a', t), entry('b', t), entry('c', at(2026, 12, 3))])
    expect(out.map((e) => e.id)).toEqual(['c', 'b', 'a'])
  })

  it('makes entries with unique ids', () => {
    const a = historyEntry('planted', NOW)
    const b = historyEntry('planted', NOW)
    expect(a.id).not.toBe(b.id)
  })
})

describe('filters', () => {
  it('sorts every type into one group', () => {
    const groupOf = (t: HistoryType) => HISTORY_FILTERS.filter((f) => f.key !== 'all' && matchesFilter(t, f.key)).map((f) => f.key)
    expect(groupOf('checked')).toEqual(['checkins'])
    expect(groupOf('unchecked')).toEqual(['checkins'])
    expect(groupOf('planted')).toEqual(['habits'])
    expect(groupOf('archived')).toEqual(['habits'])
    for (const t of ['alarm-rang', 'alarm-snoozed', 'alarm-dismissed', 'alarm-missed'] as const) expect(groupOf(t)).toEqual(['alarms'])
    expect(matchesFilter('planted', 'all')).toBe(true)
  })
})

describe('groupByDay', () => {
  it('groups by local calendar day, newest first, labelled today / yesterday / a date', () => {
    const groups = groupByDay(
      [
        entry('old', at(2026, 11, 30, 9)),
        entry('t1', at(2026, 12, 3, 8)),
        entry('y1', at(2026, 12, 2, 23, 59)),
        entry('t2', at(2026, 12, 3, 9)),
        entry('y2', at(2026, 12, 2, 0, 1)),
      ],
      NOW,
    )
    expect(groups.map((g) => g.label)).toEqual(['today', 'yesterday', 'Mon, Nov 30'])
    expect(groups[0].entries.map((e) => e.id)).toEqual(['t2', 't1'])
    expect(groups[1].entries.map((e) => e.id)).toEqual(['y1', 'y2'])
    expect(groups[0].key).toBe('2026-12-03')
  })

  it('splits at local midnight, not at 24 hours', () => {
    const groups = groupByDay([entry('late', at(2026, 12, 2, 23, 59)), entry('early', at(2026, 12, 3, 0, 1))], NOW)
    expect(groups.map((g) => g.key)).toEqual(['2026-12-03', '2026-12-02'])
  })

  it('has no groups for no entries', () => {
    expect(groupByDay([], NOW)).toEqual([])
  })
})

describe('describeEntry', () => {
  const d = (e: HistoryEntry) => describeEntry(e, [habit], [alarm])

  it('describes check-ins, with the date when it was for another day', () => {
    expect(d(entry('1', at(2026, 12, 3, 8), 'checked', { habitId: 'water', detail: '2026-12-03' }))).toMatchObject({
      text: 'checked drink water',
      tag: undefined,
    })
    expect(d(entry('2', at(2026, 12, 3, 8), 'unchecked', { habitId: 'water', detail: '2026-12-01' }))).toMatchObject({
      text: 'unchecked drink water',
      tag: 'for Dec 1',
    })
  })

  it('describes planted and archived habits', () => {
    expect(d(entry('1', NOW, 'planted', { habitId: 'water' })).text).toBe('planted drink water')
    expect(d(entry('2', NOW, 'archived', { habitId: 'water' })).text).toBe('archived drink water')
  })

  it('describes alarms, with their detail as a tag', () => {
    expect(d(entry('1', NOW, 'alarm-rang', { alarmId: 'a1' })).text).toBe('wake up rang')
    expect(d(entry('2', NOW, 'alarm-snoozed', { alarmId: 'a1', detail: '5 min' }))).toMatchObject({ text: 'wake up snoozed', tag: '5 min' })
    expect(d(entry('3', NOW, 'alarm-dismissed', { alarmId: 'a1' })).text).toBe('wake up dismissed')
    expect(d(entry('4', NOW, 'alarm-missed', { alarmId: 'a1', detail: 'app was not running' }))).toMatchObject({
      text: 'wake up missed',
      tag: 'app was not running',
    })
  })

  it('names a deleted habit or alarm instead of leaving a blank', () => {
    expect(describeEntry(entry('1', NOW, 'checked', { habitId: 'gone', detail: '2026-12-03' }), [], []).text).toBe('checked a deleted habit')
    expect(describeEntry(entry('2', NOW, 'alarm-rang', { alarmId: 'gone' }), [], []).text).toBe('a deleted alarm rang')
  })

  it('every type has a mark', () => {
    for (const t of ['checked', 'unchecked', 'planted', 'archived', 'alarm-rang', 'alarm-snoozed', 'alarm-dismissed', 'alarm-missed'] as const) {
      expect(d(entry('x', NOW, t, { habitId: 'water', alarmId: 'a1' })).mark.length).toBeGreaterThan(0)
    }
  })
})
