import { RING_CAP_MS, tick, WAKE_GAP_MS } from './ringer'
import type { Alarm } from './types'

const alarm = (over: Partial<Alarm> = {}): Alarm => ({
  id: 'a1',
  label: 'wake up',
  habitId: null,
  kind: 'recurring',
  date: null,
  time: '07:00',
  days: [0, 1, 2, 3, 4, 5, 6],
  enabled: true,
  sound: null,
  snoozeMinutes: 5,
  createdAt: new Date(2026, 0, 1).toISOString(),
  ...over,
})

// Thursday 3 December 2026.
const t = (h: number, m = 0, s = 0) => new Date(2026, 11, 3, h, m, s)

describe('tick: ringing', () => {
  it('starts an alarm when its minute arrives', () => {
    const r = tick([alarm()], [], [], t(6, 59, 59), t(7, 0, 0))
    expect(r.ring.map((x) => x.alarm.id)).toEqual(['a1'])
    expect(r.ring[0].afterSnooze).toBe(false)
    expect(r.missed).toEqual([])
  })

  it('rings once, not on every check after', () => {
    expect(tick([alarm()], [], [], t(7, 0, 0), t(7, 0, 1)).ring).toEqual([])
  })

  it('does not ring a second copy while it is already ringing', () => {
    const r = tick([alarm()], [{ alarmId: 'a1', since: t(6, 59).getTime() }], [], t(6, 59, 59), t(7, 0, 0))
    expect(r.ring).toEqual([])
  })

  it('ignores disabled alarms', () => {
    expect(tick([alarm({ enabled: false })], [], [], t(6, 59, 59), t(7, 0, 0)).ring).toEqual([])
  })
})

describe('tick: giving up after a minute', () => {
  it('expires an unanswered alarm at the cap', () => {
    const since = t(7, 0).getTime()
    expect(tick([alarm()], [{ alarmId: 'a1', since }], [], t(7, 0, 58), t(7, 0, 59)).expired).toEqual([])
    expect(tick([alarm()], [{ alarmId: 'a1', since }], [], t(7, 0, 59), new Date(since + RING_CAP_MS)).expired).toEqual(['a1'])
  })
})

describe('tick: snooze', () => {
  it('rings again when the snooze is up, and uses the snooze up', () => {
    const snooze = { alarmId: 'a1', until: t(7, 5).getTime() }
    const early = tick([alarm({ time: '03:00' })], [], [snooze], t(7, 4, 58), t(7, 4, 59))
    expect(early.ring).toEqual([])
    expect(early.consumedSnoozes).toEqual([])
    const due = tick([alarm({ time: '03:00' })], [], [snooze], t(7, 4, 59), t(7, 5, 0))
    expect(due.ring).toHaveLength(1)
    expect(due.ring[0].afterSnooze).toBe(true)
    expect(due.consumedSnoozes).toEqual(['a1'])
  })

  it('drops a snooze whose alarm was deleted', () => {
    const r = tick([], [], [{ alarmId: 'gone', until: t(7, 5).getTime() }], t(7, 4, 59), t(7, 5, 0))
    expect(r.ring).toEqual([])
    expect(r.consumedSnoozes).toEqual(['gone'])
  })

  it('does not start twice when a snooze and the next occurrence land together', () => {
    const r = tick([alarm()], [], [{ alarmId: 'a1', until: t(7, 0).getTime() }], t(6, 59, 59), t(7, 0, 0))
    expect(r.ring).toHaveLength(1)
  })
})

describe('tick: catching up', () => {
  it('reports alarms that passed while asleep as missed, never rings them late', () => {
    const r = tick([alarm({ id: 'a' }), alarm({ id: 'b', time: '09:00' })], [], [], t(6, 0), t(10, 0))
    expect(r.ring).toEqual([])
    expect(r.missed.map((x) => x.alarm.id)).toEqual(['a', 'b'])
  })

  it('treats a gap just under the limit as normal', () => {
    const last = new Date(t(7, 0, 0).getTime() - WAKE_GAP_MS + 1000)
    expect(tick([alarm()], [], [], last, t(7, 0, 1)).ring).toHaveLength(1)
  })

  it('treats a gap over the limit as missed', () => {
    const last = new Date(t(7, 0, 0).getTime() - WAKE_GAP_MS - 1000)
    const r = tick([alarm()], [], [], last, t(7, 0, 1))
    expect(r.ring).toEqual([])
    expect(r.missed).toHaveLength(1)
  })

  it('counts a snooze that came due while asleep as missed', () => {
    const r = tick([alarm({ time: '03:00' })], [], [{ alarmId: 'a1', until: t(8, 0).getTime() }], t(7, 30), t(12, 0))
    expect(r.missed).toHaveLength(1)
    expect(r.consumedSnoozes).toEqual(['a1'])
  })

  it('never counts times from before the alarm existed', () => {
    const fresh = alarm({ createdAt: t(9, 0).toISOString() })
    expect(tick([fresh], [], [], t(6, 0), t(12, 0)).missed).toEqual([])
  })
})
