import { useState } from 'react'
import { Cloud, SkyCard } from '../../components/SkyCard'

/** "n/N bloomed" banner with the butter-yellow progress bar. */
export function BloomedBanner({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  // The bar swells and the face hops the moment the day reaches 100%, not when the page opens already full.
  const full = total > 0 && done >= total
  const [wasFull, setWasFull] = useState(full)
  const [cheer, setCheer] = useState(false)
  if (full !== wasFull) {
    setWasFull(full)
    setCheer(full)
  }
  return (
    <SkyCard
      aria-label="Today's progress"
      switchTone="none"
      className="flex flex-wrap items-center gap-x-[26px] gap-y-[18px] px-5 py-[18px] sm:px-[26px]"
    >
      <span
        aria-hidden="true"
        className="flex h-[30px] w-16 items-center justify-end rounded-full border-[2.5px] border-white bg-pink px-1"
      >
        <span className="h-[18px] w-[18px] rounded-full bg-white" />
      </span>
      <p className="font-pixel text-[38px] font-semibold leading-none [text-shadow:3px_3px_0_#3E5199]">
        {done}/{total} bloomed
      </p>
      <div className="flex flex-[1_1_220px] flex-col gap-1.5">
        <div
          role="progressbar"
          aria-label="Habits done today"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          data-cheer={cheer}
          className={`h-[22px] overflow-hidden rounded-full border-[2.5px] border-white bg-white shadow-[0_0_0_2px_#4E6CC4] ${
            cheer ? 'bar-bounce' : ''
          }`}
        >
          <div className="h-full rounded-full bg-butter transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <span className="self-end rounded-full bg-white px-3 text-[13px] font-extrabold text-ink">{pct}% of today</span>
      </div>
      <p aria-hidden="true" className={`font-pixel text-[28px] ${cheer ? 'mochi-hop' : ''}`}>
        ♡ ᵕ ♡
      </p>
      <Cloud width={110} className="relative" />
    </SkyCard>
  )
}
