import { LabelPill, PaperCard } from '../../components/PaperCard'
import type { Rank } from '../../lib/ranking'

const BAR_COLORS = ['#F28DB4', '#8FA8E8']

/** Current streak by habit, longest first. */
export function Ranking({ ranks }: { ranks: Rank[] }) {
  return (
    <PaperCard labelledBy="ranking-heading" ribbon="#CFE0FF" tabs={3} className="flex-[1_1_320px]">
      <LabelPill className="!px-3.5 !text-sm">ranking</LabelPill>
      <h2 id="ranking-heading" className="mb-3 mt-2 text-[28px] font-normal leading-[1.1]">
        streak by habit
      </h2>
      {ranks.length === 0 ? (
        <p className="text-base font-bold text-wine">plant a habit and its streak shows up here ♡</p>
      ) : (
        <ol className="m-0 list-none p-0">
          {ranks.map((r, i) => (
            <li key={r.habit.id} className="flex items-center gap-2.5 py-[5px]">
              <span className="w-[116px] flex-none truncate text-[15px] font-extrabold sm:w-[150px]">{r.habit.name}</span>
              <span
                aria-hidden="true"
                className="h-4 flex-1 overflow-hidden rounded-full border-2 border-[#DCE7FF] bg-[#F2F7FF]"
              >
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${r.percent}%`, background: BAR_COLORS[i % 2] }}
                />
              </span>
              <span className="w-9 flex-none text-right font-pixel text-sm text-wine">
                <span className="sr-only">{r.streak} days</span>
                <span aria-hidden="true">{r.streak}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </PaperCard>
  )
}
