import { useState } from 'react'
import { FilterChip } from '../../components/FilterChip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { StreakGrid } from '../../components/StreakGrid'
import type { Checkins, DateKey, Habit } from '../../lib/types'

/** The full-year garden with a chip for every habit. */
export function GardenSection({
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
  const shown = active.find((h) => h.id === filter)

  return (
    <PaperCard labelledBy="garden-heading" ribbon={null} tabs={5}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <LabelPill>{now.getFullYear()}</LabelPill>
          <h2 id="garden-heading" className="mt-2 text-[30px] font-normal leading-[1.1]">
            streak garden
          </h2>
          <p className="mt-0.5 text-base font-bold text-[#3E5199]">showing: {shown ? shown.name : 'all habits'}</p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by habit">
          <FilterChip tone="sky" pressed={filter === null} onClick={() => setFilter(null)}>
            all habits
          </FilterChip>
          {active.map((h) => (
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
