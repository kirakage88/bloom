import { Cloud, SkyCard } from '../../components/SkyCard'

/** Rest-day card with the freezes left. `on` says whether auto-use is switched on in Profile. */
export function RestCard({ isRestDay, freezes, on }: { isRestDay: boolean; freezes: number; on: boolean }) {
  return (
    <SkyCard aria-label="Rest day" switchTone="grey" className="min-h-[250px] flex-[1_1_240px] p-[22px]">
      <svg width="22" height="22" viewBox="0 0 24 24" className="absolute left-7 top-[26px]" aria-hidden="true">
        <path
          d="M12 2l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.3l-5.8 3.2 1.4-6.4L2.7 8.7l6.5-.7z"
          fill="#FFE6A8"
          stroke="#2B3A6B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <p className="mt-[58px] font-pixel text-[40px] font-semibold leading-none [text-shadow:3px_3px_0_#3E5199]">
        {isRestDay ? 'rest day' : 'rest well'}
      </p>
      <p className="mt-2.5 inline-block rounded-full bg-white px-3 py-1 text-[13px] font-extrabold text-ink">
        streak freeze ×{freezes} left
      </p>
      <p className="mt-1.5 text-[13px] font-bold text-white">
        {on ? 'auto-use is on: a missed day is covered' : 'auto-use is off (turn it on in profile)'}
      </p>
      <p aria-hidden="true" className="absolute bottom-[30px] right-6 font-pixel text-[26px]">
        x_x zz
      </p>
      <Cloud width={120} className="-bottom-1.5 left-3" />
    </SkyCard>
  )
}
