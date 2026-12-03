import { CountUp } from '../../components/CountUp'
import { Cloud, SkyCard } from '../../components/SkyCard'

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

/** Current and best overall streak. */
export function StatCard({ current, best }: { current: number; best: number }) {
  return (
    <SkyCard aria-label="Streak" className="flex-[1_1_300px] p-4 md:order-first md:min-h-[280px] md:p-[22px]">
      <svg width="40" height="12" viewBox="0 0 40 12" className="absolute left-[30px] top-[30px] hidden md:block" aria-hidden="true">
        <path d="M4 12h32v-4h-6V4h-8V0h-6v4H8v4H4z" fill="#FFFFFF" />
      </svg>
      <svg width="22" height="22" viewBox="0 0 24 24" className="absolute left-[150px] top-20 hidden md:block" aria-hidden="true">
        <path
          d="M12 2l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.3l-5.8 3.2 1.4-6.4L2.7 8.7l6.5-.7z"
          fill="#FFE6A8"
          stroke="#2B3A6B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <p className="font-pixel text-[40px] font-semibold leading-none [text-shadow:2px_2px_0_#3E5199] md:mt-[72px] md:text-[54px] md:[text-shadow:3px_3px_0_#3E5199]">
        <CountUp value={current} format={days} />
      </p>
      <p className="mt-2.5 inline-block rounded-full bg-white px-3.5 py-1 text-[13px] md:text-sm font-extrabold text-ink">
        current streak ✦ best is {best}
      </p>
      <p aria-hidden="true" className="absolute bottom-[26px] right-[26px] hidden font-pixel text-[28px] md:block">
        ^ ᴗ ^
      </p>
      <Cloud width={130} className="-bottom-1.5 left-[110px] hidden md:block" />
    </SkyCard>
  )
}
