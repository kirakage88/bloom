import { format } from 'date-fns'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { describeEntry, type DayGroup } from '../../lib/history'
import type { Alarm, Habit } from '../../lib/types'

/** One card per day, newest first. Each entry is a time, a little mark and what happened. */
export function Timeline({ groups, habits, alarms }: { groups: DayGroup[]; habits: Habit[]; alarms: Alarm[] }) {
  return (
    <>
      {groups.map((g) => (
        <PaperCard key={g.key} labelledBy={`day-${g.key}`} ribbon={null} tabs={4}>
          <LabelPill>
            <h2 id={`day-${g.key}`} className="font-body text-[15px] font-extrabold leading-snug">
              {g.label}
            </h2>
          </LabelPill>
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {g.entries.map((e) => {
              const d = describeEntry(e, habits, alarms)
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <time dateTime={e.at} className="w-[68px] shrink-0 font-pixel text-sm text-bluetext">
                    {format(new Date(e.at), 'h:mm a')}
                  </time>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pink-blush text-[13px] font-extrabold text-ink"
                  >
                    {d.mark}
                  </span>
                  <span className="min-w-0 flex-1 basis-[180px] text-base font-extrabold">{d.text}</span>
                  {d.tag && (
                    <span className="rounded-full bg-sky px-3 py-0.5 text-[13px] font-extrabold text-[#1F336B]">{d.tag}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </PaperCard>
      ))}
    </>
  )
}
