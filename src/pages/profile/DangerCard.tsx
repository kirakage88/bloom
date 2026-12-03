import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Modal } from '../../components/Modal'
import { useBloom } from '../../store/useBloom'

/** The "leaving?" sky card. Deleting wipes everything on this device, after a confirmation. */
export function DangerCard() {
  const { search } = useLocation()
  const navigate = useNavigate()
  const wipe = useBloom((s) => s.wipe)
  const [confirming, setConfirming] = useState(false)

  return (
    <section
      aria-labelledby="leaving-title"
      className="sky relative flex flex-wrap items-center gap-x-5 gap-y-3 overflow-hidden rounded-[28px] border-[3px] border-white px-[22px] py-[18px] text-white shadow-[0_0_0_2.5px_#A9BFEF]"
    >
      <h2 id="leaving-title" className="font-pixel text-[30px] font-semibold leading-none [text-shadow:3px_3px_0_#4E6CC4]">
        leaving? x_x
      </h2>
      <p className="rounded-full bg-white px-3 py-0.5 text-[13px] font-extrabold text-ink">
        deleting removes every habit and streak forever
      </p>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="ml-auto min-h-[44px] rounded-full border-[2.5px] border-white bg-white px-[18px] text-[15px] font-extrabold text-[#9E2A5A]"
      >
        delete account
      </button>
      {confirming && (
        <Modal title="Delete account" onClose={() => setConfirming(false)}>
          <h3 className="font-display text-[26px] leading-none text-pink-deep">delete everything?</h3>
          <p className="mt-2 text-sm font-bold text-bluetext">
            this wipes your profile, habits, check-ins, alarms, history and settings from this device. it can’t be undone. export a backup first if you might want it back.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setConfirming(false)} className="rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum">
              keep it
            </button>
            <button
              type="button"
              onClick={() => {
                wipe()
                navigate(`/login${search}`)
              }}
              className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
            >
              delete for good
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
