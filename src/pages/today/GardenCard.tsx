import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FilterChip } from '../../components/FilterChip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { StreakGrid } from '../../components/StreakGrid'
import { checkinsInYear, perfectWeeks } from '../../lib/streaks'
import type { Checkins, DateKey, Habit } from '../../lib/types'

/** Streak garden preview with a few per-habit filters. */
export function GardenCard({
  habits,
  checkins,
  now,
  frozen,
}: {
  habits: Habit[]
  checkins: Checkins
  now: Date
  frozen?: ReadonlySet<DateKey>
}) {
  const [filter, setFilter] = useState<string | null>(null)
  const active = habits.filter((h) => !h.archived)
  const shown = filter ? active.filter((h) => h.id === filter) : active

  return (
    <PaperCard id="streaks" labelledBy="garden-title" ribbon={null} tabs={6}>
      <svg width="34" height="34" viewBox="0 0 24 24" className="absolute right-[26px] top-5" aria-hidden="true">
        <path
          d="M12 3c1.5 4 4 5 6 5-1 2-1 4 0 6-2 0-4.5 1-6 5-1.5-4-4-5-6-5 1-2 1-4 0-6 2 0 4.5-1 6-5z"
          fill="#CFE0FF"
          stroke="#2B3A6B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-wrap items-end justify-between gap-3 pr-14">
        <div>
          <LabelPill>{now.getFullYear()}</LabelPill>
          <h2 id="garden-title" className="mt-2 text-[30px] font-normal leading-[1.1]">
            <Link to="/streaks" className="inline-flex items-center text-ink no-underline">
              streak garden →
            </Link>
          </h2>
          <p className="mt-0.5 text-base font-bold text-[#4A63B8]">
            {checkinsInYear(shown, checkins, now)} check-ins this year · {perfectWeeks(shown, checkins, now)} perfect
            weeks
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by habit">
          <FilterChip tone="sky" pressed={filter === null} onClick={() => setFilter(null)}>
            all habits
          </FilterChip>
          {active.slice(0, 3).map((h) => (
            <FilterChip key={h.id} tone="sky" pressed={filter === h.id} onClick={() => setFilter(h.id)}>
              {h.name}
            </FilterChip>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <StreakGrid habits={habits} checkins={checkins} today={now} habitId={filter} frozen={frozen} />
      </div>
    </PaperCard>
  )
}
