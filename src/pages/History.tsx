import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FilterChip } from '../components/FilterChip'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { groupByDay, HISTORY_FILTERS, matchesFilter, type HistoryFilter } from '../lib/history'
import { useToday } from '../lib/useToday'
import { useBloom } from '../store/useBloom'
import { ClearHistory } from './history/ClearHistory'
import { Timeline } from './history/Timeline'

/** How many entries show at first, and how many more each "show more" adds. */
const PAGE = 100

export default function History() {
  const now = useToday()
  const history = useBloom((s) => s.history)
  const habits = useBloom((s) => s.habits)
  const alarms = useBloom((s) => s.alarms)
  const clearHistory = useBloom((s) => s.clearHistory)
  const [params, setParams] = useSearchParams()
  const [limit, setLimit] = useState(PAGE)

  const param = params.get('show')
  const filter: HistoryFilter = HISTORY_FILTERS.some((f) => f.key === param) ? (param as HistoryFilter) : 'all'

  const matching = useMemo(() => history.filter((e) => matchesFilter(e.type, filter)), [history, filter])
  // Newest first: the groups come back in order, so cut the oldest entries before grouping.
  const visible = useMemo(() => matching.slice(Math.max(0, matching.length - limit)), [matching, limit])
  const groups = useMemo(() => groupByDay(visible, now), [visible, now])
  const hidden = matching.length - visible.length

  const counts = useMemo(
    () => Object.fromEntries(HISTORY_FILTERS.map((f) => [f.key, history.filter((e) => matchesFilter(e.type, f.key)).length])),
    [history],
  )

  const choose = (key: HistoryFilter) => {
    setLimit(PAGE)
    // Keep other params (like ?demo).
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (key === 'all') next.delete('show')
        else next.set('show', key)
        return next
      },
      { replace: true },
    )
  }

  return (
    <>
      <PageTitle icon={<HeartIcon />}>MY HISTORY!!</PageTitle>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter history" className="flex flex-wrap gap-1.5">
          {HISTORY_FILTERS.map((f) => (
            <FilterChip key={f.key} pressed={filter === f.key} onClick={() => choose(f.key)}>
              {f.label} · {counts[f.key]}
            </FilterChip>
          ))}
        </div>
        <Link to={`/streaks${params.has('demo') ? '?demo' : ''}`} className="inline-flex items-center text-[15px] font-extrabold no-underline">
          ← my streaks
        </Link>
      </div>

      <p className="sr-only" role="status">
        {matching.length} {matching.length === 1 ? 'entry' : 'entries'} shown
      </p>

      {history.length === 0 && (
        <p className="text-center text-base font-bold text-bluetext">
          nothing here yet. check off a habit or set an alarm and it shows up ♡
        </p>
      )}
      {history.length > 0 && matching.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-6 py-4">
          <p className="text-base font-bold text-bluetext">nothing in {HISTORY_FILTERS.find((f) => f.key === filter)?.label} yet.</p>
          <button
            type="button"
            onClick={() => choose('all')}
            className="min-h-[44px] rounded-full border-[2.5px] border-ink bg-pink px-5 text-[15px] font-extrabold"
          >
            show all
          </button>
        </div>
      )}

      <Timeline groups={groups} habits={habits} alarms={alarms} />

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setLimit((n) => n + PAGE)}
          className="min-h-[44px] self-center rounded-full border-[2.5px] border-ink bg-white px-6 text-[15px] font-extrabold"
        >
          show more ({hidden} older)
        </button>
      )}

      <ClearHistory count={history.length} onClear={clearHistory} />
    </>
  )
}
