import { Link } from 'react-router-dom'
import { PaperCard } from '../../components/PaperCard'

/** Shown for a habit id that does not exist (deleted, or a stale link). */
export function NotFound({ search }: { search: string }) {
  return (
    <PaperCard ribbon={null} className="mx-auto max-w-md text-center">
      <h1 className="font-display text-[30px] font-normal text-pink-deep">habit not found</h1>
      <p className="mt-1 text-base font-bold text-bluetext">it may have been deleted.</p>
      <Link
        to={`/habits${search}`}
        className="mt-3 inline-flex items-center rounded-full border-[2.5px] border-ink bg-pink px-5 py-2.5 text-base font-extrabold text-ink no-underline"
      >
        ← all habits
      </Link>
    </PaperCard>
  )
}
