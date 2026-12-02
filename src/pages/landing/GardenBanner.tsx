const PALETTE = ['#EEF3FF', '#F7BCD3', '#F28DB4', '#DB4F88', '#9E2A5A']

/** Decorative sample grid: 18 weeks, deterministic so it never changes between renders. */
const CELLS = Array.from({ length: 126 }, (_, i) => {
  const v = Math.abs(Math.sin(i * 7.31) * 9137.17) % 1
  return PALETTE[v < 0.15 ? 0 : v < 0.38 ? 1 : v < 0.62 ? 2 : v < 0.85 ? 3 : 4]
})

export function GardenBanner() {
  return (
    <section
      id="garden"
      className="sky relative flex flex-wrap items-center gap-x-[34px] gap-y-[22px] overflow-hidden rounded-[30px] border-[3px] border-white px-7 pb-[30px] pt-[26px] text-white shadow-[0_0_0_2.5px_#A9BFEF]"
    >
      <span
        aria-hidden="true"
        className="absolute right-5 top-5 flex h-[30px] w-16 items-center justify-end rounded-full border-[2.5px] border-white bg-pink px-1"
      >
        <span className="h-[18px] w-[18px] rounded-full bg-white" />
      </span>
      <div className="flex-[1_1_280px]">
        <h2 className="font-pixel text-[46px] font-semibold leading-none [text-shadow:3px_3px_0_#3E5199]">
          streak garden
        </h2>
        <p className="mt-3 inline-block max-w-[360px] rounded-2xl bg-white px-3.5 py-1.5 text-[15px] font-extrabold text-ink">
          every square is a day. the more habits you finish, the pinker it blooms ✿
        </p>
      </div>
      <div
        role="img"
        aria-label="Example streak garden of 18 weeks, from pale blue for rest days to deep pink for days with every habit done"
        className="grid flex-none grid-flow-col grid-rows-[repeat(7,14px)] auto-cols-[14px] gap-1 rounded-[20px] bg-white p-3.5"
      >
        {CELLS.map((color, i) => (
          <span key={i} className="rounded" style={{ background: color }} />
        ))}
      </div>
      <svg width="140" height="60" viewBox="0 0 60 26" className="absolute -bottom-2 left-[34%]" aria-hidden="true">
        <path d="M8 26h46a8 8 0 0 0-2-14 10 10 0 0 0-18-6 9 9 0 0 0-16 4 8 8 0 0 0-10 16z" fill="#FFFFFF" />
      </svg>
    </section>
  )
}
