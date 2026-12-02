import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { verifyPin } from '../../lib/pin'
import { useBloom } from '../../store/useBloom'
import { Field } from './Field'
import { SUBMIT_CLASS } from './SignupForm'

/** Unlocks the local profile on this device (PIN only if one was set). */
export function LoginForm({ onSwitchToSignup }: { onSwitchToSignup: () => void }) {
  const profile = useBloom((s) => s.profile)
  const unlocked = useBloom((s) => s.unlocked)
  const unlock = useBloom((s) => s.unlock)
  const wipe = useBloom((s) => s.wipe)
  const navigate = useNavigate()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [forgot, setForgot] = useState(false)
  const [confirmErase, setConfirmErase] = useState(false)

  if (!profile) {
    return (
      <div className="flex flex-col gap-3.5">
        <p className="rounded-2xl bg-pink-blush px-3.5 py-2 text-sm font-bold">
          there is no profile on this device yet.
        </p>
        <button type="button" className={SUBMIT_CLASS} onClick={onSwitchToSignup}>
          sign up instead ♡
        </button>
      </div>
    )
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (profile?.pinHash && !(await verifyPin(pin, profile.pinHash))) {
      setPin('')
      return setError("that PIN doesn't match. try again?")
    }
    unlock()
    navigate('/today')
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
      <p className="text-[15px] font-extrabold">
        hi, <span className="text-pink-deep">{profile.name}</span> ✿
      </p>
      {profile.pinHash && !unlocked && (
        <Field
          id="pin"
          label="PIN"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
          autoFocus
        />
      )}
      <p role="alert" className="min-h-[1.25rem] text-sm font-extrabold text-rasp">
        {error}
      </p>
      <button type="submit" className={SUBMIT_CLASS}>
        {profile.pinHash && !unlocked ? 'unlock ♡' : 'continue ♡'}
      </button>

      {profile.pinHash && !unlocked && (
        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            aria-expanded={forgot}
            onClick={() => setForgot(!forgot)}
            className="text-sm font-extrabold text-rasp underline"
          >
            forgot PIN?
          </button>
          {forgot && (
            <div className="rounded-2xl bg-pink-blush p-3.5 text-sm font-semibold">
              <p>
                nothing leaves this device, so a PIN can't be recovered. you can erase this profile and all its
                habits and start over.
              </p>
              {confirmErase ? (
                <button
                  type="button"
                  onClick={() => {
                    wipe()
                    setForgot(false)
                    setConfirmErase(false)
                    onSwitchToSignup()
                  }}
                  className="mt-2 rounded-full border-[3px] border-ink bg-white px-4 font-extrabold"
                >
                  yes, erase everything
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmErase(true)}
                  className="mt-2 rounded-full border-[3px] border-pink bg-white px-4 font-extrabold"
                >
                  erase and start over
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </form>
  )
}
