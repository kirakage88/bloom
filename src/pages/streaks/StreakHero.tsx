import { CountUp } from '../../components/CountUp'
import { Cloud, SkyCard } from '../../components/SkyCard'

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

const SHADOW = '[text-shadow:3px_3px_0_#4E6CC4]'

function note(current: number, best: number): string {
  if (current === 0) return 'start again today ♡'
  if (current >= best) return 'your longest streak ever ✦'
  return `${best - current + 1} more to beat your best`
}

/** The sky card: the overall streak, where a day counts when at least one habit is done. */
export function StreakHero({ current, best }: { current: number; best: number }) {
  return (
    <SkyCard aria-label="Current streak" className="min-h-[220px] flex-[1.4_1_340px] p-[22px]">
      <svg width="40" height="12" viewBox="0 0 40 12" aria-hidden="true">
        <path d="M4 12h32v-4h-6V4h-8V0h-6v4H8v4H4z" fill="#FFFFFF" />
      </svg>
      <p className={`mt-[34px] font-pixel text-[56px] font-semibold leading-none ${SHADOW}`}>
        <CountUp value={current} format={days} />
      </p>
      <p className="mt-2.5 inline-block rounded-full bg-white px-3.5 py-1 text-sm font-extrabold text-ink">
        current streak · {note(current, best)}
      </p>
      <p aria-hidden="true" className="absolute bottom-[26px] right-[26px] font-pixel text-[28px]">
        ^ ᴗ ^
      </p>
      <Cloud width={130} className="-bottom-2 left-[40%]" />
    </SkyCard>
  )
}

export function StatTiles({
  longest,
  perfectWeeks,
  checkins,
  freezes,
}: {
  longest: number
  perfectWeeks: number
  checkins: number
  freezes: number
}) {
  const tile = 'rounded-[22px] px-4 py-3.5'
  const label = 'font-pixel text-[13px] text-wine'
  return (
    <dl className="grid flex-[1_1_300px] grid-cols-2 gap-3">
      <div className={`${tile} border-[2.5px] border-sky-line bg-white`}>
        <dt className={label}>LONGEST</dt>
        <dd className="mt-0.5 font-display text-[32px]">
          <CountUp value={longest} format={days} />
        </dd>
      </div>
      <div className={`${tile} border-[2.5px] border-sky-line bg-white`}>
        <dt className={label}>PERFECT WEEKS</dt>
        <dd className="mt-0.5 font-display text-[32px]">{perfectWeeks}</dd>
      </div>
      <div className={`${tile} border-[2.5px] border-sky-line bg-white`}>
        <dt className={label}>CHECK-INS</dt>
        <dd className="mt-0.5 font-display text-[32px]">
          <CountUp value={checkins} />
        </dd>
      </div>
      <div className={`${tile} border-[3px] border-pink bg-pink-cream text-plum`}>
        <dt className={label}>FREEZES</dt>
        <dd className="mt-0.5 font-display text-[32px] text-pink-deep">×{freezes}</dd>
      </div>
    </dl>
  )
}
