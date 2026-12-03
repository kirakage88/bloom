import { Cloud, SkyCard } from '../../components/SkyCard'
import { nextEvent } from '../../lib/alarms'
import { formatTime, untilLabel } from '../../lib/reminders'
import type { Alarm, Habit, Settings } from '../../lib/types'
import { useMinuteClock } from '../../lib/useToday'

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** The sky card: the very next reminder or alarm and how long until it. Refreshes every minute. */
export function NextUp({ habits, alarms, settings }: { habits: Habit[]; alarms: Alarm[]; settings: Settings }) {
  const now = useMinuteClock()
  const next = nextEvent(habits, alarms, settings, now)
  const tomorrow = next && next.at.toDateString() !== now.toDateString()

  return (
    <SkyCard aria-label="Next reminder" switchTone="none" className="min-h-[200px] p-5">
      <span className="inline-block rounded-full bg-white px-3 text-[13px] font-extrabold text-ink">next up</span>
      {next ? (
        <>
          <p className="mt-3.5 font-pixel text-[46px] font-semibold leading-none [text-shadow:3px_3px_0_#4E6CC4]">
            {formatTime(hhmm(next.at))}
          </p>
          <p className="mt-2 inline-block rounded-2xl bg-white px-3 py-1 text-sm font-extrabold text-ink">
            {next.kind === 'alarm' ? '⏰ ' : ''}{next.label} · {untilLabel(now, next.at)}
            {tomorrow ? ' · tomorrow' : ''}
          </p>
        </>
      ) : (
        <p className="mt-3.5 inline-block rounded-2xl bg-white px-3 py-1 text-sm font-extrabold text-ink">
          {settings.remindersEnabled ? 'nothing coming up ♡' : 'reminders are paused ☾'}
        </p>
      )}
      <p aria-hidden="true" className="absolute bottom-5 right-5 font-pixel text-2xl">
        •ᴗ•
      </p>
      <Cloud width={100} className="-bottom-1.5 left-6" />
    </SkyCard>
  )
}
