import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { updatePin } from '../../lib/profile'
import { FIELD_INPUT, LABEL } from '../addhabit/Pickers'

export type PinMode = 'set' | 'change' | 'remove'

const TITLES: Record<PinMode, string> = { set: 'set a PIN', change: 'change PIN', remove: 'remove PIN' }
const digits = (v: string) => v.replace(/\D/g, '').slice(0, 6)

/** Sets, changes or removes the PIN lock. Asks for the current PIN first when there is one. */
export function PinModal({
  mode,
  stored,
  onDone,
  onClose,
}: {
  mode: PinMode
  stored: string | null
  onDone: (pinHash: string | null) => void
  onClose: () => void
}) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    e.stopPropagation()
    const result = await updatePin(stored, current, mode === 'remove' ? null : next)
    if (result.ok) onDone(result.pinHash)
    else setError(result.error)
  }

  return (
    <Modal title={TITLES[mode]} onClose={onClose}>
      <h3 className="font-display text-[28px] leading-none text-pink-deep">{TITLES[mode]}</h3>
      <p className="mt-1.5 text-sm font-bold text-bluetext">
        a privacy lock that hides bloom on this device. it is not real security, and it can’t be recovered if you forget it.
      </p>
      <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-3">
        {mode !== 'set' && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="current-pin" className={LABEL}>
              current PIN
            </label>
            <input
              id="current-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={current}
              onChange={(e) => setCurrent(digits(e.target.value))}
              className={`${FIELD_INPUT} !min-h-[44px] !text-base`}
            />
          </div>
        )}
        {mode !== 'remove' && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-pin-field" className={LABEL}>
              new PIN
            </label>
            <input
              id="new-pin-field"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              placeholder="4 to 6 digits"
              value={next}
              onChange={(e) => setNext(digits(e.target.value))}
              className={`${FIELD_INPUT} !min-h-[44px] !text-base`}
            />
          </div>
        )}
        <p role="alert" className="min-h-[1.25rem] text-sm font-extrabold text-rasp">
          {error}
        </p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={onClose} className="rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum">
            cancel
          </button>
          <button
            type="submit"
            className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
          >
            {mode === 'remove' ? 'remove PIN' : 'save PIN'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
