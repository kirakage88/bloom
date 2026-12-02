import { format } from 'date-fns'
import { useState } from 'react'
import { Mochi } from '../../components/Mochi'
import { systemClock } from '../../lib/dates'

const HABITS = ['drink 8 glasses', 'skincare routine', 'gratitude journal', 'read 20 pages']

/** The tilted pink to-do card. Local state only; it is a demo, not real data. */
export function HeroCard() {
  const [now] = useState(systemClock)
  const [done, setDone] = useState<boolean[]>([true, true, false, false])
  const count = done.filter(Boolean).length
  const pct = Math.round((count / HABITS.length) * 100)

  return (
    <div className="relative flex flex-[1_1_340px] justify-center">
      <svg width="34" height="34" viewBox="0 0 24 24" className="absolute left-[6%] top-2.5" aria-hidden="true">
        <path
          d="M12 2l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.3l-5.8 3.2 1.4-6.4L2.7 8.7l6.5-.7z"
          fill="#FFE6A8"
          stroke="#2B3A6B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <div className="w-[320px] max-w-full rotate-2 rounded-[36px] bg-pink-blush p-2.5 shadow-[0_0_0_3px_#F4A6C6,6px_8px_0_#9DB6EC]">
        <div className="flex flex-col gap-2.5 rounded-[28px] border-[3px] border-pink bg-pink-cream p-4 text-plum">
          <div className="relative flex items-center gap-3">
            <div className="flex w-[86px] flex-col items-center rounded-[18px] border-[3px] border-pink bg-white py-1">
              <span className="text-xs font-extrabold text-rasp">{format(now, 'EEEE')}</span>
              <span className="rounded-full bg-pink-deep px-3 font-display text-lg leading-[1.35] text-white">
                {format(now, 'd')}
              </span>
              <span className="text-xs font-extrabold text-rasp">{format(now, 'MMMM')}</span>
            </div>
            <span className="font-display text-3xl text-pink-deep">today</span>
            <Mochi size={58} className="absolute -right-2 -top-4" />
          </div>
          <div
            role="progressbar"
            aria-label="Habits done today"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-[18px] overflow-hidden rounded-full border-[2.5px] border-[#FBE7A6] bg-[#FFF8DC]"
          >
            <div className="h-full bg-butter transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          {HABITS.map((name, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={done[i]}
              onClick={() => setDone(done.map((d, j) => (j === i ? !d : d)))}
              className={`flex min-h-[44px] items-center gap-2.5 rounded-full border-[3px] px-3.5 text-left ${
                done[i] ? 'border-streak-2 bg-[#FFE0EC]' : 'border-pink-blush bg-white'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-5 w-5 flex-none rounded-full border-[2.5px] ${
                  done[i] ? 'border-pink-deep bg-pink-deep' : 'border-pink bg-white'
                }`}
              />
              <span className={`flex-1 text-[15px] font-extrabold ${done[i] ? 'line-through' : ''}`}>{name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
