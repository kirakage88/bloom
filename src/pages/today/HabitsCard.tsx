import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import { chipTone } from '../../components/Chip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { toKey } from '../../lib/dates'
import { progressMessage } from '../../lib/today'
import type { Checkins, Habit } from '../../lib/types'
import { HabitRow } from './HabitRow'

/** Today's checklist. `all` is every active habit, so chip colors stay stable from day to day. */
export function HabitsCard({
  all,
  todays,
  checkins,
  now,
  done,
  onTap,
  onLog,
  onReset,
}: {
  all: Habit[]
  todays: Habit[]
  checkins: Checkins
  now: Date
  done: number
  onTap: (h: Habit) => void
  onLog: (h: Habit, amount: number) => void
  onReset: (h: Habit) => void
}) {
  const key = toKey(now)
  const message =
    all.length === 0
      ? 'no habits yet. plant your first one ♡'
      : todays.length === 0
        ? 'nothing is scheduled today. enjoy your rest ✿'
        : progressMessage(done, todays.length)

  return (
    <PaperCard id="today" labelledBy="today-title" tabs={4} className="flex-[2_1_440px]">
      <LabelPill>{format(now, 'EEE').toLowerCase()}</LabelPill>
      <div className="flex flex-wrap items-center justify-between gap-2.5 md:pr-[50px]">
        <h2 id="today-title" className="mt-1 text-[22px] font-normal leading-[1.1] md:mt-2 md:text-[30px]">
          today's habits
        </h2>
        <Link
          to="/habits/new"
          className="flex items-center rounded-full border-2 border-ink bg-pink px-3.5 text-sm font-extrabold md:border-[2.5px] md:px-4 md:text-[15px] text-ink no-underline"
        >
          + add habit
        </Link>
      </div>
      <p className="mb-3 mt-0.5 text-sm font-bold md:mb-3.5 md:text-base text-[#4A63B8]" aria-live="polite">
        {message}
      </p>
      {todays.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2.5">
          {todays.map((h) => (
            <HabitRow
              key={h.id}
              habit={h}
              count={checkins[h.id]?.[key] ?? 0}
              tone={chipTone(all.indexOf(h))}
              onTap={() => onTap(h)}
              onLog={(amount) => onLog(h, amount)}
              onReset={() => onReset(h)}
            />
          ))}
        </div>
      )}
      {all.length === 0 && (
        <Link
          to="/habits/new"
          className="mt-1 flex items-center justify-center rounded-full border-[3px] border-white bg-pink-deep px-6 py-3 text-lg font-extrabold text-white no-underline shadow-[0_0_0_2.5px_#F4A6C6]"
        >
          plant a habit ♡
        </Link>
      )}
    </PaperCard>
  )
}
