import { freezeState } from '../lib/freezes'
import { overallStreak } from '../lib/streaks'
import type { AppData } from '../lib/types'
import { recentGrid } from '../lib/widgets'

const LEVELS = ['bg-streak-0', 'bg-streak-1', 'bg-streak-2', 'bg-streak-3', 'bg-streak-4']

/** The current streak over a small garden of the last 16 weeks. */
export function StreakContent({ data, now }: { data: AppData; now: Date }) {
  const { frozen } = freezeState(data.habits, data.checkins, data.settings, now)
  const streak = overallStreak(data.habits, data.checkins, now, frozen)
  const weeks = recentGrid(data.habits, data.checkins, frozen, now, 16)
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2">
      <p className="font-pixel text-3xl leading-none text-pink-deep">
        {streak} {streak === 1 ? 'day' : 'days'}
      </p>
      <div role="img" aria-label={`Streak garden of the last 16 weeks. Current streak: ${streak} days.`} className="flex gap-[3px]">
        {weeks.map((column) => (
          <div key={column[0].key} className="flex flex-col gap-[3px]">
            {column.map((cell) => (
              <span
                key={cell.key}
                className={`flex h-[12px] w-[12px] items-center justify-center rounded-[3px] text-[10px] leading-none ${
                  cell.future ? '' : cell.frozen ? 'bg-sky text-ink' : LEVELS[cell.level]
                }`}
              >
                {cell.frozen ? '❄' : ''}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
