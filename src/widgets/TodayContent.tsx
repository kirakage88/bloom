import { askToCheck } from '../lib/desktop'
import type { AppData } from '../lib/types'
import { todayList } from '../lib/widgets'
import { Private } from './Private'

/** Today's habits. A tap is sent to the main window, which records it. */
export function TodayContent({ data, now }: { data: AppData; now: Date }) {
  if (data.profile?.pinHash) return <Private />
  const rows = todayList(data.habits, data.checkins, now)
  if (rows.length === 0) return <p className="p-2 text-center text-sm font-bold text-wine">nothing due today. rest up ♡</p>
  const finished = rows.filter((r) => r.done).length
  return (
    <>
      <p className="mb-1.5 text-center text-sm font-extrabold text-ink">
        {finished} of {rows.length} done
      </p>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {rows.map(({ habit, count, done }) => (
          <li key={habit.id}>
            <button
              type="button"
              aria-pressed={done}
              // Finished multi-step habits stay as they are (see widgetTap).
              disabled={done && habit.dailyGoal > 1}
              onClick={() => askToCheck(habit.id)}
              className="flex w-full items-center gap-2 rounded-full border-2 border-pink bg-pink-cream px-2 text-left"
            >
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-full border-2 border-pink-deep text-sm font-extrabold ${done ? 'bg-pink-deep text-white' : 'bg-white'}`}
              >
                {done ? '✓' : ''}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-extrabold text-ink">{habit.name}</span>
              {habit.dailyGoal > 1 && (
                <span className="font-pixel text-xs text-wine">
                  {count}/{habit.dailyGoal}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
