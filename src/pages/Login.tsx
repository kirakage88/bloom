import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useBloom } from '../store/useBloom'
import { LoginForm } from './login/LoginForm'
import { SignupForm } from './login/SignupForm'
import { SkyPanel } from './login/SkyPanel'

type Mode = 'signup' | 'login'

const COPY: Record<Mode, { heading: string; sub: string }> = {
  signup: {
    heading: 'plant your garden',
    sub: 'make a profile on this device and start your very first streak today. everything stays right here.',
  },
  login: {
    heading: 'welcome back!',
    sub: 'your habits missed you. unlock bloom to keep your streak blooming.',
  },
}

export default function Login() {
  const hasProfile = useBloom((s) => s.profile !== null)
  const [mode, setMode] = useState<Mode>(hasProfile ? 'login' : 'signup')
  const tabs = useRef<Record<Mode, HTMLButtonElement | null>>({ signup: null, login: null })

  const switchTo = (m: Mode) => {
    setMode(m)
    tabs.current[m]?.focus()
  }

  // Arrow keys move between the two tabs, as in the ARIA tabs pattern.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') switchTo(mode === 'signup' ? 'login' : 'signup')
  }

  const tab = (m: Mode, label: string) => (
    <button
      ref={(el) => {
        tabs.current[m] = el
      }}
      role="tab"
      id={`tab-${m}`}
      type="button"
      aria-selected={mode === m}
      aria-controls="account-panel"
      tabIndex={mode === m ? 0 : -1}
      onClick={() => setMode(m)}
      className={`min-h-[44px] rounded-full px-[18px] text-[15px] font-extrabold ${
        mode === m ? 'bg-pink-deep text-white' : 'bg-transparent text-plum'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="relative overflow-hidden px-5 pb-12 pt-6">
      <Link to="/" className="relative mx-auto mb-[26px] flex max-w-[1040px] items-center gap-2.5 no-underline">
        <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3.2 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z"
            fill="#F4A6C6"
            stroke="#2B3A6B"
            strokeWidth="1.6"
          />
        </svg>
        <span className="font-display text-4xl leading-none">bloom</span>
      </Link>

      <div className="stagger relative mx-auto flex max-w-[1040px] flex-wrap items-stretch gap-[26px]">
        <section className="flex-[1_1_420px] rounded-[44px] bg-pink-blush p-3 shadow-[0_0_0_3px_#F4A6C6,8px_10px_0_#9DB6EC]">
          <div className="box-border flex h-full flex-col gap-3.5 rounded-[34px] border-[3px] border-pink bg-pink-cream p-7 text-plum">
            <div
              role="tablist"
              aria-label="Account"
              onKeyDown={onKeyDown}
              className="flex gap-1 self-start rounded-full border-[3px] border-pink bg-white p-1"
            >
              {tab('signup', 'sign up')}
              {tab('login', 'log in')}
            </div>
            <h1 className="mt-1 text-[44px] font-normal leading-[1.05] text-pink-deep">{COPY[mode].heading}</h1>
            <p className="text-base font-semibold">{COPY[mode].sub}</p>
            <div id="account-panel" role="tabpanel" aria-labelledby={`tab-${mode}`} className="flex flex-col gap-3.5">
              {mode === 'signup' ? <SignupForm /> : <LoginForm onSwitchToSignup={() => switchTo('signup')} />}
            </div>
          </div>
        </section>
        <SkyPanel />
      </div>
    </div>
  )
}
