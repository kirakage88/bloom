import { useState } from 'react'
import { Chip } from '../../components/Chip'
import { AVATAR_COLORS, type ProfileStats } from '../../lib/profile'
import type { Profile } from '../../lib/types'

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Mochi on a colored circle, the name, a few stats, and a picker for the circle's color. */
export function ProfileCard({
  profile,
  since,
  stats,
  onAvatar,
}: {
  profile: Profile
  since: string
  stats: ProfileStats
  onAvatar: (hex: string) => void
}) {
  const [picking, setPicking] = useState(false)
  // Each new picture color makes Mochi hop once (the changed key replays the animation).
  const [hops, setHops] = useState(0)
  const color = profile.avatar ?? AVATAR_COLORS[0].hex

  return (
    <section
      aria-labelledby="profile-name"
      className="flex-[1_1_300px] rounded-[40px] bg-blush p-3 shadow-[0_0_0_3px_#F4A6C6]"
    >
      <div className="flex flex-col items-center gap-2.5 rounded-[30px] border-[3px] border-pink bg-pink-cream p-6 text-center text-plum">
        <div
          style={{ background: color }}
          className="flex h-[130px] w-[130px] items-center justify-center overflow-hidden rounded-full border-4 border-white shadow-[0_0_0_3px_#F4A6C6]"
        >
          <svg
            key={hops}
            width="110"
            height="124"
            viewBox="0 0 230 260"
            role="img"
            aria-label="Profile picture: Mochi the bunny"
            className={`mochi ${hops > 0 ? 'mochi-hop' : ''}`}
          >
            <g className="mochi-ear">
              <ellipse cx="84" cy="62" rx="20" ry="54" fill="#FFFFFF" stroke="#6B1F45" strokeWidth="5" transform="rotate(-12 84 62)" />
              <ellipse cx="84" cy="66" rx="9" ry="38" fill="#F7BCD3" transform="rotate(-12 84 66)" />
            </g>
            <g className="mochi-ear">
              <ellipse cx="146" cy="62" rx="20" ry="54" fill="#FFFFFF" stroke="#6B1F45" strokeWidth="5" transform="rotate(12 146 62)" />
              <ellipse cx="146" cy="66" rx="9" ry="38" fill="#F7BCD3" transform="rotate(12 146 66)" />
            </g>
            <ellipse cx="115" cy="180" rx="82" ry="72" fill="#FFFFFF" stroke="#6B1F45" strokeWidth="5" />
            <circle className="mochi-eye" cx="88" cy="165" r="7" fill="#6B1F45" />
            <circle className="mochi-eye" cx="142" cy="165" r="7" fill="#6B1F45" />
            <ellipse cx="72" cy="186" rx="12" ry="7" fill="#F7BCD3" />
            <ellipse cx="158" cy="186" rx="12" ry="7" fill="#F7BCD3" />
            <path d="M107 180q4 6 8 0q4 6 8 0" fill="none" stroke="#6B1F45" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
        <h2 id="profile-name" className="mt-1 break-all font-display text-[38px] font-normal leading-none text-pink-deep">
          {profile.name}
        </h2>
        <p className="text-[15px] font-bold">blooming since {since} ✿</p>
        <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
          <li>
            <Chip tone="pink" className="!text-[13px]">
              ♡ {stats.streak}-day streak
            </Chip>
          </li>
          <li>
            <Chip tone="blue" className="!text-[13px]">
              {plural(stats.habits, 'habit')}
            </Chip>
          </li>
          <li>
            <span className="inline-block rounded-full border-2 border-white bg-[#FFF1CC] px-2.5 py-px text-[13px] font-extrabold text-[#6A4A00] shadow-[0_0_0_1.5px_#EBCB72]">
              {plural(stats.badges, 'badge')}
            </span>
          </li>
        </ul>
        <button
          type="button"
          aria-expanded={picking}
          onClick={() => setPicking(!picking)}
          className="mt-1.5 min-h-[44px] rounded-full border-[3px] border-pink bg-white px-5 text-[15px] font-extrabold text-plum"
        >
          change picture
        </button>
        {picking && (
          <div role="radiogroup" aria-label="Picture color" className="flex flex-wrap justify-center gap-2.5">
            {AVATAR_COLORS.map((c) => {
              const on = color === c.hex
              return (
                <button
                  key={c.hex}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${c.label} picture`}
                  onClick={() => {
                    if (!on) setHops((n) => n + 1)
                    onAvatar(c.hex)
                  }}
                  style={{ background: c.hex, boxShadow: `0 0 0 ${on ? 3 : 1.5}px #6B1F45` }}
                  className="h-11 w-11 rounded-full border-[3px] border-white"
                />
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
