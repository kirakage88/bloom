import { LabelPill, PaperCard } from '../../components/PaperCard'
import type { HeartDay } from '../../lib/today'

const HEART_FILL = { full: '#F4A6C6', partial: '#FFE0EC', empty: '#FFFFFF', none: '#FFFFFF', future: '#FFFFFF' }

const spoken = (d: HeartDay): string =>
  d.state === 'future'
    ? `${d.name}: not yet`
    : d.state === 'none'
      ? `${d.name}: nothing scheduled`
      : `${d.name}: ${d.done} of ${d.total} habits done`

/** Sunday-to-Saturday hearts. A full heart means every scheduled habit was done. */
export function HeartWeek({ week }: { week: HeartDay[] }) {
  return (
    <PaperCard id="week" labelledBy="week-title" ribbon="#CFE0FF" className="flex-[1_1_280px]">
      <LabelPill>week</LabelPill>
      <h2 id="week-title" className="mb-1 mt-2 text-[28px] font-normal leading-[1.1]">
        heart week
      </h2>
      <p className="mb-3.5 text-[15px] font-bold text-[#4A63B8]">full heart = every habit done</p>
      <ol className="grid list-none grid-cols-7 gap-1.5 p-0">
        {week.map((d) => (
          <li
            key={d.key}
            aria-label={spoken(d)}
            aria-current={d.isToday ? 'date' : undefined}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 py-2 ${
              d.isToday ? 'border-streak-2 bg-[#FFF0F6]' : 'border-[#DCE7FF] bg-[#F7FAFF]'
            }`}
          >
            <span aria-hidden="true" className="text-[13px] font-extrabold">
              {d.letter}
            </span>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3.2 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z"
                fill={HEART_FILL[d.state]}
                stroke="#2B3A6B"
                strokeWidth="1.6"
              />
            </svg>
            <span aria-hidden="true" className="font-pixel text-xs">
              {d.state === 'future' || d.state === 'none' ? '–' : `${d.done}/${d.total}`}
            </span>
          </li>
        ))}
      </ol>
    </PaperCard>
  )
}
