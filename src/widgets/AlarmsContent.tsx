import { formatTime, untilLabel } from '../lib/reminders'
import type { AppData } from '../lib/types'
import { upcomingAlarms } from '../lib/widgets'
import { Private } from './Private'

/** The next three alarms. */
export function AlarmsContent({ data, now }: { data: AppData; now: Date }) {
  if (data.profile?.pinHash) return <Private />
  const next = upcomingAlarms(data.alarms, now, 3)
  if (next.length === 0) return <p className="p-2 text-center text-sm font-bold text-wine">no alarms set ☾</p>
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {next.map(({ alarm, at }) => (
        <li key={alarm.id} className="flex items-center gap-2.5 rounded-2xl border-2 border-sky-line px-3 py-1.5">
          <span className="font-pixel text-xl leading-none text-pink-deep">{formatTime(alarm.time)}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-extrabold text-ink">{alarm.label}</span>
            <span className="block text-xs font-bold text-bluetext">{untilLabel(now, at)}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
