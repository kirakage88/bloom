import { Link } from 'react-router-dom'
import { Chip } from '../../components/Chip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { folderColor, lastSevenDays, weekSummary, type DayState } from '../../lib/habits'
import { formatTime, repeatLabel } from '../../lib/reminders'
import { habitStreak } from '../../lib/streaks'
import type { Checkins, Habit } from '../../lib/types'

const DOT: Record<DayState, string> = {
  done: 'border-pink-deep bg-streak-2',
  missed: 'border-[#DCE7FF] bg-[#F7FAFF]',
  pending: 'border-dashed border-sky-line bg-white',
  off: 'border-dotted border-[#DCE7FF] bg-transparent',
}

/** "8AM · every 2 hrs", or "any time" when there is neither a reminder nor a note. */
export const habitNote = (h: Habit): string =>
  [h.reminderTime ? formatTime(h.reminderTime) : '', h.note].filter(Boolean).join(' · ') || 'any time'

export function HabitCard({ habit, checkins, today }: { habit: Habit; checkins: Checkins; today: Date }) {
  const dots = lastSevenDays(habit, checkins, today)
  const streak = habitStreak(habit, checkins, today)
  const titleId = `habit-${habit.id}-title`

  return (
    <PaperCard as="article" labelledBy={titleId} ribbon={folderColor(habit.folder)} className="flex flex-col gap-1.5">
      <LabelPill className="self-start !px-3.5 !text-sm">{repeatLabel(habit.days)}</LabelPill>
      <h2 id={titleId} className="mt-1 text-[26px] font-normal leading-[1.1]">
        {habit.name}
      </h2>
      <p className="text-[15px] font-bold text-bluetext">{habitNote(habit)}</p>
      <div className="mt-1.5 flex items-center gap-[5px]">
        <div role="img" aria-label={`Last 7 days: ${weekSummary(dots)}`} className="flex gap-[5px]">
          {dots.map((d) => (
            <span key={d.key} className={`h-[22px] w-[22px] rounded-[7px] border-2 ${DOT[d.state]}`} />
          ))}
        </div>
        <span aria-hidden="true" className="ml-1.5 font-pixel text-[13px] text-wine">
          last 7 days
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <Chip tone="pink" className="!text-[13px]">
          {streak > 0 ? `♡ ${streak}-day streak` : '♡ start a streak'}
        </Chip>
        <Link
          to={`/habits/${habit.id}`}
          aria-label={`View ${habit.name}`}
          className="inline-flex items-center px-1 text-[15px] font-extrabold no-underline"
        >
          view →
        </Link>
      </div>
    </PaperCard>
  )
}
