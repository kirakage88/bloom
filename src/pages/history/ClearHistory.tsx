import { useState } from 'react'
import { Modal } from '../../components/Modal'

/** "clear history" behind a confirmation. It only clears the log: habits, check-ins and alarms stay. */
export function ClearHistory({ count, onClear }: { count: number; onClear: () => void }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <section
      aria-labelledby="clear-history-title"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-[22px] py-4"
    >
      <h2 id="clear-history-title" className="text-[22px] font-normal leading-none">
        tidy up
      </h2>
      <p className="flex-1 basis-[220px] text-sm font-semibold text-bluetext">
        clearing only empties this list. your habits, streaks and alarms stay.
      </p>
      <button
        type="button"
        disabled={count === 0}
        onClick={() => setConfirming(true)}
        className="min-h-[44px] rounded-full border-[2.5px] border-ink bg-white px-[18px] text-[15px] font-extrabold disabled:opacity-50"
      >
        clear history
      </button>
      {confirming && (
        <Modal title="Clear history" onClose={() => setConfirming(false)}>
          <h3 className="font-display text-[26px] leading-none text-pink-deep">clear the history?</h3>
          <p className="mt-2 text-sm font-bold text-bluetext">
            this removes all {count} entries from the list. your habits, check-ins and alarms are not touched. it can’t be undone.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum"
            >
              keep it
            </button>
            <button
              type="button"
              onClick={() => {
                onClear()
                setConfirming(false)
              }}
              className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
            >
              clear it
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
