import { format } from 'date-fns'
import { useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { buildYearGrid, monthLabels, toKey, type GridCell } from '../lib/dates'
import { useInView } from '../lib/motion'
import { dayLevel, daySummary, type DaySummary, type GridLevel } from '../lib/streaks'
import type { Checkins, DateKey, Habit } from '../lib/types'

/** Level 0 is the empty pale blue from the designs; 1 to 4 are the pink ramp. */
const LEVEL_COLORS = ['#EEF3FF', '#F7BCD3', '#F28DB4', '#DB4F88', '#9E2A5A']

const CELL = 12
const GAP = 3

interface Cell extends GridCell {
  level: GridLevel
  summary: DaySummary
  /** A streak freeze covered this day (the overall garden only). */
  frozen: boolean
}

interface Tip {
  key: string
  x: number
  y: number
}

const describe = (c: Cell): string =>
  `${format(c.date, 'EEE, MMM d')}: ${
    c.frozen
      ? 'streak freeze used, streak kept'
      : c.summary.total === 0
        ? 'nothing scheduled'
        : `${c.summary.done} of ${c.summary.total} habits done`
  }`

/** A tiny snowflake for a frozen day. */
function Snowflake() {
  return (
    <svg viewBox="0 0 12 12" width={CELL} height={CELL} aria-hidden="true" className="snow-twinkle pointer-events-none block">
      <path d="M6 1v10M1.7 3.5l8.6 5M1.7 8.5l8.6-5" stroke="#3E5199" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/**
 * GitHub-style streak garden: 7 rows by 53 weeks, color = share of that day's
 * habits completed. One tab stop; arrow keys move between days; hover and
 * focus show a tooltip. Pass `habitId` to show a single habit.
 */
export function StreakGrid({
  habits,
  checkins,
  today,
  habitId = null,
  frozen,
}: {
  habits: Habit[]
  checkins: Checkins
  today: Date
  habitId?: string | null
  /** Days a streak freeze covered; shown as snowflakes when the whole garden is showing. */
  frozen?: ReadonlySet<DateKey>
}) {
  const todayK = toKey(today)
  const [focusKey, setFocusKey] = useState(todayK)
  const [tip, setTip] = useState<Tip | null>(null)
  // The cells pop in column by column the first time the garden is seen (at once with reduced motion).
  const [gardenRef, seen] = useInView<HTMLDivElement>(0.1)
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  const { columns, cells, labels, totalDone, activeDays } = useMemo(() => {
    const shown = habitId ? habits.filter((h) => h.id === habitId) : habits
    const grid = buildYearGrid(today)
    const columns: Cell[][] = grid.map((col) =>
      col.map((c) => ({
        ...c,
        level: c.future ? (0 as GridLevel) : dayLevel(shown, checkins, c.date),
        summary: c.future ? { done: 0, total: 0 } : daySummary(shown, checkins, c.date),
        frozen: !c.future && !habitId && (frozen?.has(c.key) ?? false),
      })),
    )
    const cells = columns.flat().filter((c) => !c.future)
    return {
      columns,
      cells,
      labels: monthLabels(grid),
      totalDone: cells.reduce((n, c) => n + c.summary.done, 0),
      activeDays: cells.filter((c) => c.summary.done > 0).length,
    }
    // todayK, not `today`: the grid only changes when the day does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits, checkins, habitId, frozen, todayK])

  const show = (key: string) => (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) =>
    setTip({ key, x: e.currentTarget.offsetLeft, y: e.currentTarget.offsetTop })

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step) return
    const i = cells.findIndex((c) => c.key === (e.target as HTMLElement).dataset.key)
    if (i < 0) return
    e.preventDefault()
    const next = cells[Math.min(cells.length - 1, Math.max(0, i + step))]
    setFocusKey(next.key)
    refs.current[next.key]?.focus()
  }

  const tipCell = tip ? cells.find((c) => c.key === tip.key) : undefined

  return (
    <div ref={gardenRef} className="overflow-x-auto pb-1">
      <p id="garden-help" className="sr-only">
        {totalDone} habits completed across {activeDays} days in the past year. Use the arrow keys to move between
        days; each day announces how many habits were done.
      </p>
      <div className="flex min-w-[780px] gap-2" role="group" aria-label="Streak garden" aria-describedby="garden-help">
        <div
          aria-hidden="true"
          className="grid pt-[22px] text-[11px] font-bold leading-3"
          style={{ gridTemplateRows: `repeat(7, ${CELL}px)`, rowGap: GAP }}
        >
          <span />
          <span>Mon</span>
          <span />
          <span>Wed</span>
          <span />
          <span>Fri</span>
          <span />
        </div>

        <div className="flex flex-col gap-1.5">
          <div
            aria-hidden="true"
            className="grid text-xs font-bold"
            style={{ gridTemplateColumns: `repeat(${columns.length}, ${CELL}px)`, columnGap: GAP }}
          >
            {labels.map((l) => (
              <span key={l.col} className="whitespace-nowrap" style={{ gridColumn: l.col + 1, gridRow: 1 }}>
                {l.label}
              </span>
            ))}
          </div>

          <div
            onKeyDown={onKeyDown}
            className={`relative grid ${seen ? 'garden-in' : 'garden-wait'}`}
            data-seen={seen}
            style={{
              gridAutoFlow: 'column',
              gridTemplateRows: `repeat(7, ${CELL}px)`,
              gridAutoColumns: `${CELL}px`,
              gap: GAP,
            }}
          >
            {columns.flat().map((c, i) =>
              c.future ? (
                <span key={c.key} aria-hidden="true" className="rounded bg-[#EEF3FF] opacity-40" />
              ) : (
                <button
                  key={c.key}
                  ref={(el) => {
                    refs.current[c.key] = el
                  }}
                  type="button"
                  data-key={c.key}
                  tabIndex={c.key === focusKey ? 0 : -1}
                  aria-label={describe(c)}
                  onMouseEnter={show(c.key)}
                  onMouseLeave={() => setTip(null)}
                  onFocus={(e) => {
                    setFocusKey(c.key)
                    show(c.key)(e)
                  }}
                  onBlur={() => setTip(null)}
                  className="!min-h-0 !min-w-0 overflow-hidden rounded"
                  style={{
                    background: c.frozen ? '#CFE0FF' : LEVEL_COLORS[c.level],
                    border: c.frozen ? '1px solid #9DB6EC' : c.level === 0 ? '1px solid #DCE7FF' : undefined,
                    width: CELL,
                    height: CELL,
                    // Which grid column this day is in: the pop-in delay follows it.
                    ['--col' as string]: Math.floor(i / 7),
                  }}
                >
                  {c.frozen && <Snowflake />}
                </button>
              ),
            )}
            {tip && tipCell && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-extrabold text-ink shadow-hard-xs"
                style={{ left: tip.x + CELL / 2, top: tip.y - 34 }}
              >
                {describe(tipCell)}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-2.5 flex min-w-[780px] items-center justify-end gap-1 text-xs font-bold"
      >
        less
        {LEVEL_COLORS.map((c, i) => (
          <span
            key={c}
            className="h-3 w-3 rounded"
            style={{ background: c, border: i === 0 ? '1px solid #DCE7FF' : undefined }}
          />
        ))}
        more
        {frozen && frozen.size > 0 && !habitId && (
          <span className="ml-3 inline-flex items-center gap-1">
            <span className="h-3 w-3 overflow-hidden rounded border border-[#9DB6EC] bg-[#CFE0FF]">
              <Snowflake />
            </span>
            freeze used
          </span>
        )}
      </div>
    </div>
  )
}
