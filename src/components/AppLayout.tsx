import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useBloom } from '../store/useBloom'
import { AlarmRunner } from './AlarmRunner'
import { Celebration } from './Celebration'
import { Decor } from './Decor'
import { Header } from './Header'
import { TabBar } from './TabBar'

/** Shared frame for every app page: header, pink frame, dotted panel, footer. */
export function AppLayout() {
  const profile = useBloom((s) => s.profile)
  const unlocked = useBloom((s) => s.unlocked)
  const { pathname } = useLocation()

  // No local profile yet, or a PIN-locked one: go to sign up / log in.
  if (!profile || !unlocked) return <Navigate to="/login" replace />

  return (
    <div className="relative overflow-hidden px-3 pb-28 pt-6 sm:px-5 md:pb-14">
      <Decor />
      <div className="relative mb-[18px]">
        <Header />
      </div>

      <div className="relative mx-auto max-w-[1120px] rounded-[52px] bg-[var(--frame)] p-3.5 shadow-[0_0_0_3px_#fff,8px_10px_0_var(--frame-shadow)]">
        <span aria-hidden="true" className="absolute -left-[11px] top-[150px] h-[74px] w-3 rounded-l-lg bg-[var(--frame)]" />
        <span aria-hidden="true" className="absolute -left-[11px] top-[244px] h-[46px] w-3 rounded-l-lg bg-[var(--frame)]" />
        <span aria-hidden="true" className="absolute -right-[11px] top-[200px] h-24 w-3 rounded-r-lg bg-[var(--frame)]" />

        <div className="idots relative flex flex-col gap-5 rounded-[40px] border-[3px] border-white px-4 pb-16 pt-6 sm:px-[26px]">
          {/* Keyed by path so each page fades up when you arrive on it, but not on every re-render. */}
          <main key={pathname} className="stagger flex flex-col gap-5">
            <Outlet />
          </main>
          <footer className="flex flex-wrap justify-between gap-2 text-[13px] font-extrabold tracking-wide">
            <span>♡ ✿ ☁ MADE WITH BLOOM</span>
            <span>ONE LITTLE STEP AT A TIME</span>
          </footer>
          <span
            aria-hidden="true"
            className="absolute -bottom-[3px] left-1/2 flex h-[46px] w-[150px] -translate-x-1/2 justify-center rounded-t-[75px] bg-white pt-2.5"
          >
            <svg width="26" height="22" viewBox="0 0 24 21">
              <path
                d="M12 20s-7.5-4.6-9.6-9.2C.9 7.3 3.2 3.5 6.9 3.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.5 15.4 12 20 12 20z"
                fill="#F4A6C6"
                stroke="#2B3A6B"
                strokeWidth="1.6"
              />
            </svg>
          </span>
        </div>
      </div>
      <TabBar />
      <AlarmRunner />
      <Celebration />
    </div>
  )
}
