import { format } from 'date-fns'
import { useState } from 'react'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { monthBounds, monthCalendar, shiftMonth, type CalendarState } from '../../lib/detail'
import type { Checkins, Habit } from '../../lib/types'

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const LOOK: Record<CalendarState, string> = {
  done: 'border-[#E38AB0] bg-pink text-[#5C1838]',
  missed: 'border-[#DCE7FF] bg-white text-ink',
  pending: 'border-dashed border-sky-line bg-white text-ink',
  future: 'border-transparent bg-[#F7FAFF] text-[#6E7AA6]',
  off: 'border-dotted border-[#DCE7FF] bg-transparent text-[#6E7AA6]',
  before: 'border-transparent bg-transparent text-[#6E7AA6]',
}

const WORD: Record<CalendarState, string> = {
  done: ', done',
  missed: ', missed',
  pending: ', not done yet',
  future: '',
  off: ', not scheduled',
  before: '',
}

/** A month at a time. Tapping a past or current day fixes it: done becomes missed and back. */
export function MonthCalendar({
  habit,
  checkins,
  today,
  onToggle,
}: {
  habit: Habit
  checkins: Checkins
  today: Date
  onToggle: (key: string) => void
}) {
  const [month, setMonth] = useState(() => shiftMonth(today, 0))
  const { first, last } = monthBounds(habit, today)
  const { lead, days } = monthCalendar(habit, checkins, month, today)
  const canBack = month > first
  const canNext = month < last
  const nav = 'flex h-11 w-11 items-center justify-center rounded-full border-[2.5px] border-ink bg-white text-lg font-extrabold disabled:opacity-40'

  return (
    <PaperCard labelledBy="calendar-title" ribbon={habit.color} tabs={4} className="flex-[1.3_1_380px]">
      <LabelPill className="!px-3.5 !text-sm">{format(month, 'MMM yyyy').toLowerCase()}</LabelPill>
      <h3 id="calendar-title" className="mb-0.5 mt-2 text-[28px] font-normal leading-[1.1]">
        monthly bloom
      </h3>
      <p className="mb-3.5 text-[15px] font-bold text-bluetext">tap a day to fix a missed check-in</p>
      <div className="mb-2 flex gap-2">
        <button type="button" aria-label="Previous month" disabled={!canBack} onClick={() => setMonth(shiftMonth(month, -1))} className={nav}>
          ‹
        </button>
        <button type="button" aria-label="Next month" disabled={!canNext} onClick={() => setMonth(shiftMonth(month, 1))} className={nav}>
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {LETTERS.map((l, i) => (
          <span key={i} aria-hidden="true" className="text-[13px] font-extrabold">
            {l}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((d) => (
          <button
            key={d.key}
            type="button"
            disabled={!d.editable}
            aria-pressed={d.editable ? d.state === 'done' : undefined}
            aria-label={`${format(d.date, 'MMMM d')}${WORD[d.state]}`}
            aria-current={d.isToday ? 'date' : undefined}
            onClick={() => onToggle(d.key)}
            className={`h-11 rounded-[14px] border-[2.5px] text-[15px] font-extrabold ${LOOK[d.state]} ${
              d.isToday ? '!border-solid !border-ink' : ''
            }`}
          >
            {d.n}
          </button>
        ))}
      </div>
    </PaperCard>
  )
}
