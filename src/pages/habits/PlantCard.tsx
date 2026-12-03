import { Link } from 'react-router-dom'

/** The dashed "plant a new habit" card at the end of the grid. */
export function PlantCard() {
  return (
    <Link
      to="/habits/new"
      className="flex min-h-[230px] flex-col items-center justify-center gap-2 rounded-[28px] border-[3px] border-dashed border-pink bg-pink-cream text-plum no-underline"
    >
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-white bg-pink-deep text-[30px] font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
      >
        +
      </span>
      <span className="font-display text-2xl text-pink-deep">plant a new habit</span>
      <span className="text-sm font-bold">pick a starter or write your own</span>
    </Link>
  )
}
