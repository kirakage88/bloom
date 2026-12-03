/** Right-hand sky card with example reminder bubbles and Mochi holding a heart. */
export function SkyPanel() {
  return (
    <section
      aria-label="A peek at bloom"
      className="sky relative flex min-h-[520px] flex-[1_1_360px] flex-col gap-3.5 overflow-hidden rounded-[40px] border-[3px] border-white p-[30px] text-white shadow-[0_0_0_2.5px_#A9BFEF,8px_10px_0_#F4A6C6]"
    >
      <span
        aria-hidden="true"
        className="absolute right-6 top-6 flex h-[30px] w-16 items-center justify-end rounded-full border-[2.5px] border-white bg-pink px-1"
      >
        <span className="h-[18px] w-[18px] rounded-full bg-white" />
      </span>
      <svg width="40" height="12" viewBox="0 0 40 12" aria-hidden="true">
        <path d="M4 12h32v-4h-6V4h-8V0h-6v4H8v4H4z" fill="#FFFFFF" />
      </svg>
      <p className="mt-[18px] font-pixel text-5xl font-semibold leading-none [text-shadow:3px_3px_0_#3E5199]">
        hi cutie!
      </p>
      <p className="max-w-[300px] self-start rounded-2xl bg-white px-3.5 py-2 text-base font-extrabold text-ink">
        small steps every day turn into a whole garden ✿
      </p>
      <div className="mt-auto flex flex-col gap-2">
        <span className="self-start rounded-[16px_16px_16px_4px] bg-[#FFE0EC] px-3 py-1.5 text-sm font-extrabold text-[#5C1838]">
          drink water, babe ♡
        </span>
        <span className="self-start rounded-[16px_16px_16px_4px] bg-white px-3 py-1.5 text-sm font-extrabold text-ink">
          7-day streak! you're a sprout now ✦
        </span>
      </div>
      <svg
        width="170"
        height="190"
        viewBox="0 0 230 260"
        className="mochi absolute bottom-1.5 right-[18px]"
        role="img"
        aria-label="Mochi the bunny holding a heart"
      >
        <g className="mochi-ear">
          <ellipse cx="84" cy="62" rx="20" ry="54" fill="#FFFFFF" stroke="#2B3A6B" strokeWidth="4" transform="rotate(-12 84 62)" />
          <ellipse cx="84" cy="66" rx="9" ry="38" fill="#F7BCD3" transform="rotate(-12 84 66)" />
        </g>
        <g className="mochi-ear">
          <ellipse cx="146" cy="62" rx="20" ry="54" fill="#FFFFFF" stroke="#2B3A6B" strokeWidth="4" transform="rotate(12 146 62)" />
          <ellipse cx="146" cy="66" rx="9" ry="38" fill="#F7BCD3" transform="rotate(12 146 66)" />
        </g>
        <ellipse cx="115" cy="175" rx="82" ry="72" fill="#FFFFFF" stroke="#2B3A6B" strokeWidth="4" />
        <circle className="mochi-eye" cx="88" cy="160" r="6" fill="#2B3A6B" />
        <circle className="mochi-eye" cx="142" cy="160" r="6" fill="#2B3A6B" />
        <ellipse cx="72" cy="180" rx="12" ry="7" fill="#F7BCD3" />
        <ellipse cx="158" cy="180" rx="12" ry="7" fill="#F7BCD3" />
        <path d="M107 174q4 6 8 0q4 6 8 0" fill="none" stroke="#2B3A6B" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M115 238s-22-13-28-26c-4-10 2-21 13-21 6 0 11 4 15 9 4-5 9-9 15-9 11 0 17 11 13 21-6 13-28 26-28 26z"
          fill="#F4A6C6"
          stroke="#2B3A6B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    </section>
  )
}
