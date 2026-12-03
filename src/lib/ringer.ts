import { missedAlarms } from './alarms'
import type { Alarm } from './types'

/** A ringing alarm is silenced and counted as missed after about a minute. */
export const RING_CAP_MS = 60_000
/**
 * If more time than this passed between two checks, the app was asleep or closed: alarms in the gap
 * are reported as missed, not rung late.
 */
export const WAKE_GAP_MS = 90_000

export interface Ringing {
  alarmId: string
  /** Epoch ms when it started ringing. */
  since: number
}

export interface Snooze {
  alarmId: string
  /** Epoch ms when it rings again. */
  until: number
}

export interface TickResult {
  /** Alarms that start ringing now. */
  ring: { alarm: Alarm; at: Date; afterSnooze: boolean }[]
  /** Alarms whose time passed while the app was not looking. */
  missed: { alarm: Alarm; at: Date }[]
  /** Alarms that rang for the whole cap without an answer. */
  expired: string[]
  /** Snoozes that came due (and are done with, ring or missed). */
  consumedSnoozes: string[]
}

/**
 * One check of the clock: what starts ringing, what was missed, what gave up. Pure, so the timing
 * rules are tested without timers. `lastTick` is when the previous check ran (or when the app was
 * last seen, at startup).
 */
export function tick(alarms: Alarm[], ringing: Ringing[], snoozes: Snooze[], lastTick: Date, now: Date): TickResult {
  const awake = now.getTime() - lastTick.getTime() <= WAKE_GAP_MS
  const isRinging = (id: string) => ringing.some((r) => r.alarmId === id)
  const result: TickResult = { ring: [], missed: [], expired: [], consumedSnoozes: [] }

  for (const due of missedAlarms(alarms, lastTick, now)) {
    if (!awake) result.missed.push(due)
    else if (!isRinging(due.alarm.id)) result.ring.push({ ...due, afterSnooze: false })
  }

  for (const s of snoozes) {
    if (s.until > now.getTime()) continue
    result.consumedSnoozes.push(s.alarmId)
    const alarm = alarms.find((a) => a.id === s.alarmId)
    if (!alarm) continue
    const at = new Date(s.until)
    if (!awake) result.missed.push({ alarm, at })
    else if (!isRinging(alarm.id) && !result.ring.some((r) => r.alarm.id === alarm.id)) {
      result.ring.push({ alarm, at, afterSnooze: true })
    }
  }

  result.expired = ringing.filter((r) => now.getTime() - r.since >= RING_CAP_MS).map((r) => r.alarmId)
  return result
}
