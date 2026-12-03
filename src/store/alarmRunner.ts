import { afterRing, snoozeUntil } from '../lib/alarms'
import { bringToFront } from '../lib/desktop'
import { historyEntry } from '../lib/history'
import { notify } from '../lib/notify'
import { nextReminderTime, reminderMessage } from '../lib/reminders'
import { tick, WAKE_GAP_MS } from '../lib/ringer'
import { soundEngine } from '../lib/sounds'
import { isDone } from '../lib/streaks'
import { toKey } from '../lib/dates'
import type { Alarm } from '../lib/types'
import { isDemo, useBloom } from './useBloom'
import { useRinger } from './useRinger'

const LAST_SEEN_KEY = 'bloom:last-seen'

const readLastSeen = (): Date | null => {
  try {
    const v = localStorage.getItem(LAST_SEEN_KEY)
    const d = v ? new Date(v) : null
    return d && !Number.isNaN(d.getTime()) ? d : null
  } catch {
    return null
  }
}

/** When the app last ran, so a start-up can tell which alarms passed while it was closed. Never written in demo mode. */
const writeLastSeen = (d: Date) => {
  if (isDemo()) return
  try {
    localStorage.setItem(LAST_SEEN_KEY, d.toISOString())
  } catch {
    // Blocked storage: catch-up just has nothing to go on next time.
  }
}

/** The stop function of each ringing alarm's sound. */
const stops = new Map<string, () => void>()

function silence(alarmId: string) {
  stops.get(alarmId)?.()
  stops.delete(alarmId)
}

function removeRinging(alarmId: string) {
  useRinger.setState((r) => ({ ringing: r.ringing.filter((x) => x.alarmId !== alarmId) }))
}

function startRinging(alarm: Alarm, now: Date, afterSnooze: boolean) {
  const bloom = useBloom.getState()
  silence(alarm.id)
  stops.set(alarm.id, soundEngine.ring(alarm.sound ?? bloom.settings.alarmSound, bloom.settings.alarmVolume))
  useRinger.setState((r) => ({ ringing: [...r.ringing, { alarmId: alarm.id, since: now.getTime() }] }))
  bloom.addHistory(
    historyEntry('alarm-rang', now, {
      alarmId: alarm.id,
      habitId: alarm.habitId ?? undefined,
      detail: afterSnooze ? 'after snooze' : undefined,
    }),
  )
  notify(`⏰ ${alarm.label}`, afterSnooze ? 'snooze is up!' : 'time!')
  bringToFront() // if Bloom is hidden in the tray, show the ring dialog (desktop app only)
  // A one-time alarm switches itself off after it rings; it stays in the list.
  if (!afterSnooze) bloom.updateAlarm(afterRing(alarm))
}

/** Habit reminders that came due since the last check go out as notifications (if the person allowed it). */
function sendReminders(lastTick: Date, now: Date) {
  const { habits, checkins, settings } = useBloom.getState()
  if (!settings.notifications || !settings.remindersEnabled) return
  const today = toKey(now)
  for (const h of habits) {
    const due = nextReminderTime(h, settings, lastTick)
    if (!due || due > now || isDone(h, checkins, today)) continue
    notify(`${h.emoji} ${h.name}`, reminderMessage(settings.tone, h.name))
  }
}

/**
 * One check of the clock. Rings what is due, reports what was missed while the app was asleep or
 * closed (never ringing it late), gives up on alarms ignored for a minute, and sends reminders.
 */
export function step(now: Date, lastTick: Date) {
  const bloom = useBloom.getState()
  const ringer = useRinger.getState()
  const result = tick(bloom.alarms, ringer.ringing, ringer.snoozes, lastTick, now)

  for (const r of result.ring) startRinging(r.alarm, now, r.afterSnooze)

  for (const m of result.missed) {
    bloom.addHistory(historyEntry('alarm-missed', m.at, { alarmId: m.alarm.id, habitId: m.alarm.habitId ?? undefined, detail: 'app was not running' }))
    bloom.updateAlarm(afterRing(useBloom.getState().alarms.find((a) => a.id === m.alarm.id) ?? m.alarm))
  }

  for (const id of result.expired) {
    silence(id)
    removeRinging(id)
    const alarm = useBloom.getState().alarms.find((a) => a.id === id)
    bloom.addHistory(historyEntry('alarm-missed', now, { alarmId: id, habitId: alarm?.habitId ?? undefined, detail: 'not answered' }))
  }

  if (result.missed.length || result.consumedSnoozes.length) {
    useRinger.setState((r) => ({
      missed: r.missed + result.missed.length,
      snoozes: r.snoozes.filter((s) => !result.consumedSnoozes.includes(s.alarmId)),
    }))
  }

  if (now.getTime() - lastTick.getTime() <= WAKE_GAP_MS) sendReminders(lastTick, now)
}

/** Stops the sound and logs it. Used by Dismiss. */
export function dismissAlarm(alarmId: string, now: Date = new Date()) {
  const alarm = useBloom.getState().alarms.find((a) => a.id === alarmId)
  silence(alarmId)
  removeRinging(alarmId)
  useBloom
    .getState()
    .addHistory(historyEntry('alarm-dismissed', now, { alarmId, habitId: alarm?.habitId ?? undefined }))
}

/** Stops the sound now and rings again after the alarm's snooze length. */
export function snoozeAlarm(alarmId: string, now: Date = new Date()) {
  const alarm = useBloom.getState().alarms.find((a) => a.id === alarmId)
  if (!alarm) return dismissAlarm(alarmId, now)
  silence(alarmId)
  removeRinging(alarmId)
  useRinger.setState((r) => ({
    snoozes: [...r.snoozes.filter((s) => s.alarmId !== alarmId), { alarmId, until: snoozeUntil(now, alarm.snoozeMinutes).getTime() }],
  }))
  useBloom
    .getState()
    .addHistory(historyEntry('alarm-snoozed', now, { alarmId, habitId: alarm.habitId ?? undefined, detail: `${alarm.snoozeMinutes} min` }))
}

export const clearMissedNote = () => useRinger.setState({ missed: 0 })

/**
 * Starts the clock that rings alarms while the app is open. It checks every second, and again when
 * the page becomes visible (waking from sleep). Returns a function that stops it and any sound.
 */
export function startAlarmRunner(): () => void {
  let last = readLastSeen() ?? new Date()
  const run = () => {
    const now = new Date()
    step(now, last)
    last = now
    writeLastSeen(now)
  }
  run()
  const id = setInterval(run, 1000)
  const onVisible = () => document.visibilityState === 'visible' && run()
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearInterval(id)
    document.removeEventListener('visibilitychange', onVisible)
    for (const stop of stops.values()) stop()
    stops.clear()
  }
}
