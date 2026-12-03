import type { Badge } from '../../lib/badges'

/** The pink nested card with round badges: solid when earned, dashed while locked. */
export function BadgeShelf({ badges }: { badges: Badge[] }) {
  return (
    <section aria-labelledby="badge-heading" className="flex-[1_1_320px] rounded-[36px] bg-blush p-2.5 shadow-[0_0_0_3px_#F4A6C6]">
      <div className="flex flex-col gap-3.5 rounded-[28px] border-[3px] border-pink bg-pink-cream p-5 text-plum">
        <h2 id="badge-heading" className="text-[30px] font-normal leading-none text-pink-deep">
          badge shelf
        </h2>
        <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0">
          {badges.map((b) => (
            <li key={b.id} className="flex flex-col items-center gap-1.5 text-center">
              <span
                aria-hidden="true"
                className={`flex h-[76px] w-[76px] items-center justify-center rounded-full border-[3px] font-display text-[22px] ${
                  b.earned
                    ? 'border-solid border-white bg-pink-deep text-white'
                    : 'border-dashed border-[#E3A9C1] bg-white text-wine'
                }`}
              >
                {b.mark}
              </span>
              <span className="text-sm font-extrabold">{b.name}</span>
              <span className="text-xs font-bold text-wine">
                <span className="sr-only">{b.earned ? 'earned' : 'locked'}: </span>
                {b.state}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
