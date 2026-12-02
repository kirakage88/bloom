import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { hashPin, isValidPin } from '../../lib/pin'
import { useBloom } from '../../store/useBloom'
import { Field } from './Field'

export const SUBMIT_CLASS =
  'mt-1.5 min-h-[52px] cursor-pointer rounded-full border-[3px] border-white bg-pink-deep py-3 text-lg font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]'

/** Creates the local profile. Nothing leaves this device. */
export function SignupForm() {
  const createProfile = useBloom((s) => s.createProfile)
  const hasProfile = useBloom((s) => s.profile !== null)
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('tell us what to call you first ♡')
    if (pin && !isValidPin(pin)) return setError('a PIN is 4 to 6 digits, or leave it empty.')
    createProfile(name.trim(), pin ? await hashPin(pin) : null)
    navigate('/habits/new')
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
      {hasProfile && (
        <p role="note" className="rounded-2xl bg-pink-blush px-3.5 py-2 text-sm font-bold">
          this device already has a profile. creating a new one replaces it, but your habits stay.
        </p>
      )}
      <Field
        id="name"
        label="what should we call you?"
        placeholder="your cute name"
        autoComplete="nickname"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={30}
      />
      <Field
        id="new-pin"
        label="PIN lock (optional)"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        placeholder="4 to 6 digits"
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
        hint="a privacy lock that hides bloom on this device. it is not real security, and it can't be recovered if you forget it."
      />
      <p role="alert" className="min-h-[1.25rem] text-sm font-extrabold text-rasp">
        {error}
      </p>
      <button type="submit" className={SUBMIT_CLASS}>
        create profile ♡
      </button>
    </form>
  )
}
