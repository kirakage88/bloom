import { Cloud, SkyCard } from '../../components/SkyCard'
import { repeatLabel } from '../../lib/reminders'
import type { Habit } from '../../lib/types'

const SHADOW = '[text-shadow:3px_3px_0_#4E6CC4]'

/** The sky card at the top: the habit's name and its own streak. */
export function StreakHero({ habit, streak, best }: { habit: Habit; streak: number; best: number }) {
  const note =
    streak === 0
      ? 'start again today ♡'
      : streak >= best
        ? 'your longest streak ever ✦ keep going!'
        : `best is ${best} ✦ keep going!`
  return (
    <SkyCard
      aria-label="Habit streak"
      switchTone={habit.archived ? 'grey' : 'pink'}
      className="min-h-[250px] flex-[2_1_420px] p-6"
    >
      <span className="inline-block rounded-full bg-white px-3.5 text-sm font-extrabold text-ink">
        {repeatLabel(habit.days)} · {habit.folder}
      </span>
      <h2 className={`mt-3 font-display text-[44px] font-normal leading-none ${SHADOW}`}>
        <span aria-hidden="true">{habit.emoji} </span>
        {habit.name}
      </h2>
      <p className={`mt-3.5 font-pixel text-[54px] font-semibold leading-none ${SHADOW}`}>
        {streak} {streak === 1 ? 'day' : 'days'}
      </p>
      <p className="mt-2 inline-block rounded-full bg-white px-3.5 py-0.5 text-sm font-extrabold text-ink">
        {habit.archived ? 'archived · paused' : note}
      </p>
      <p aria-hidden="true" className="absolute bottom-6 right-[26px] font-pixel text-[28px]">
        ✧ ᴗ ✧
      </p>
      <Cloud width={130} className="-bottom-2 left-[46%]" />
    </SkyCard>
  )
}

export function StatTiles({
  best,
  monthDone,
  monthTotal,
  allTime,
  freezes,
}: {
  best: number
  monthDone: number
  monthTotal: number
  allTime: number
  freezes: number
}) {
  const tiles: [string, string][] = [
    ['BEST STREAK', String(best)],
    ['THIS MONTH', `${monthDone}/${monthTotal}`],
    ['ALL TIME', String(allTime)],
    ['FREEZES LEFT', String(freezes)],
  ]
  return (
    <dl className="grid flex-[1_1_260px] grid-cols-2 gap-3">
      {tiles.map(([label, value]) => (
        <div key={label} className="rounded-[22px] border-[2.5px] border-sky-line bg-white px-4 py-3.5">
          <dt className="font-pixel text-[13px] text-wine">{label}</dt>
          <dd className="mt-0.5 font-display text-[30px]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
