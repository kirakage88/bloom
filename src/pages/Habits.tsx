import { Link, useSearchParams } from 'react-router-dom'
import { FilterChip } from '../components/FilterChip'
import { PageTitle } from '../components/PageTitle'
import { activeHabits, filterHabits, folderCounts } from '../lib/habits'
import { useToday } from '../lib/useToday'
import { useBloom } from '../store/useBloom'
import { ArchivedBanner } from './habits/ArchivedBanner'
import { HabitCard } from './habits/HabitCard'
import { PlantCard } from './habits/PlantCard'

export default function Habits() {
  const now = useToday()
  const habits = useBloom((s) => s.habits)
  const checkins = useBloom((s) => s.checkins)
  const setArchived = useBloom((s) => s.setArchived)
  const [params, setParams] = useSearchParams()

  const query = params.get('q') ?? ''
  const folders = folderCounts(habits)
  const folderParam = params.get('folder')
  // An unknown folder in the URL (say, a bookmarked one that is now empty) means "all".
  const folder = folders.some((f) => f.folder === folderParam) ? folderParam : null

  // Keep other params (like ?demo) when search or folder change.
  const update = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const clearFilters = () =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('q')
        next.delete('folder')
        return next
      },
      { replace: true },
    )

  const shown = filterHabits(habits, query, folder)
  const total = activeHabits(habits).length
  const archived = habits.filter((h) => h.archived)

  return (
    <>
      <PageTitle
        icon={
          <svg width="20" height="18" viewBox="0 0 24 21">
            <path
              d="M12 20s-7.5-4.6-9.6-9.2C.9 7.3 3.2 3.5 6.9 3.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.5 15.4 12 20 12 20z"
              fill="#FFFFFF"
              stroke="#2B3A6B"
              strokeWidth="2"
            />
          </svg>
        }
      >
        MY HABITS!!
      </PageTitle>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="habit-search" className="sr-only">
          search habits
        </label>
        <input
          id="habit-search"
          type="search"
          value={query}
          onChange={(e) => update('q', e.target.value)}
          placeholder="search my habits ˚✿"
          className="min-h-12 flex-[1_1_260px] rounded-full border-[2.5px] border-sky-line bg-white px-5 text-base font-bold text-ink placeholder:text-[#8C6A7C]"
        />
        {total > 0 && (
          <div role="group" aria-label="Filter by folder" className="flex flex-wrap gap-1.5">
            <FilterChip pressed={folder === null} onClick={() => update('folder', null)}>
              all · {total}
            </FilterChip>
            {folders.map((f) => (
              <FilterChip key={f.folder} pressed={folder === f.folder} onClick={() => update('folder', f.folder)}>
                {f.folder} · {f.count}
              </FilterChip>
            ))}
          </div>
        )}
        <Link
          to="/habits/new"
          aria-label="Add habit"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-pink text-2xl font-extrabold leading-none text-ink no-underline shadow-hard-xs"
        >
          +
        </Link>
      </div>

      <p className="sr-only" role="status">
        {shown.length} {shown.length === 1 ? 'habit' : 'habits'} shown
      </p>

      {total > 0 && shown.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-6 py-4">
          <p className="text-base font-bold text-bluetext">no habits match{query ? ` “${query}”` : ''}.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="min-h-[44px] rounded-full border-[2.5px] border-ink bg-pink px-5 text-[15px] font-extrabold"
          >
            clear search
          </button>
        </div>
      )}

      {total === 0 && (
        <p className="text-center text-base font-bold text-bluetext">
          nothing planted yet. your first habit takes less than a minute ♡
        </p>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-[18px]">
        {shown.map((h) => (
          <HabitCard key={h.id} habit={h} checkins={checkins} today={now} />
        ))}
        <PlantCard />
      </div>

      <ArchivedBanner archived={archived} onRestore={(h) => setArchived(h.id, false)} />
    </>
  )
}
