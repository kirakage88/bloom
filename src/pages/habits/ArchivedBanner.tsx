import { useState } from 'react'
import { Cloud, SkyCard } from '../../components/SkyCard'
import type { Habit } from '../../lib/types'

/** Archived habits are paused, not gone. Bring them back from here. */
export function ArchivedBanner({ archived, onRestore }: { archived: Habit[]; onRestore: (h: Habit) => void }) {
  const [open, setOpen] = useState(false)
  if (archived.length === 0) return null

  const single = archived.length === 1
  const names = archived.map((h) => h.name).join(' · ')

  return (
    <SkyCard aria-label="Archived habits" switchTone="none" className="px-5 py-5 sm:px-[26px]">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3.5">
        <h2 className="font-pixel text-[34px] font-semibold leading-none [text-shadow:3px_3px_0_#3E5199]">
          archived ({archived.length})
        </h2>
        <p className="rounded-full bg-white px-3.5 py-1 text-sm font-extrabold text-ink">{names} — paused, not gone ✿</p>
        <button
          type="button"
          aria-expanded={single ? undefined : open}
          aria-label={single ? `Bring back ${archived[0].name}` : undefined}
          onClick={() => (single ? onRestore(archived[0]) : setOpen(!open))}
          className="ml-auto min-h-[44px] rounded-full border-[2.5px] border-white bg-pink px-5 text-[15px] font-extrabold text-[#5C1838]"
        >
          bring one back
        </button>
      </div>
      {!single && open && (
        <ul className="relative z-10 mt-3.5 flex list-none flex-wrap gap-2 p-0">
          {archived.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                aria-label={`Bring back ${h.name}`}
                onClick={() => onRestore(h)}
                className="min-h-[44px] rounded-full border-2 border-white bg-white px-4 text-sm font-extrabold text-ink"
              >
                {h.name} · bring back
              </button>
            </li>
          ))}
        </ul>
      )}
      <Cloud width={110} className="-bottom-2 left-[44%]" />
    </SkyCard>
  )
}
