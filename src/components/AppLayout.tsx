import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useBloom } from '../store/useBloom'
import { AlarmRunner } from './AlarmRunner'
import { Celebration } from './Celebration'
import { Decor } from './Decor'
import { Header } from './Header'
import { InstallHint } from './InstallHint'
import { TabBar } from './TabBar'

/** Shared frame for every app page: header, pink frame, dotted panel, footer. */
export function AppLayout() {
  const profile = useBloom((s) => s.profile)
  const unlocked = useBloom((s) => s.unlocked)
  const { pathname } = useLocation()

  // No local profile yet, or a PIN-locked one: go to sign up / log in.
  if (!profile || !unlocked) return <Navigate to="/login" replace />

  return (
    <div className="pb-tabbar relative overflow-hidden px-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-5 md:pt-6">
      <div className="hidden md:block">
        <Decor />
      </div>
      <div className="relative mb-3 md:mb-[18px]">
        <Header />
      </div>

      {/* Phones get a plain page; the pink phone frame and dotted panel start at tablet width. */}
      <div className="relative mx-auto max-w-[1120px] md:rounded-[52px] md:bg-[var(--frame)] md:p-3.5 md:shadow-[0_0_0_3px_#fff,8px_10px_0_var(--frame-shadow)]">
        <span aria-hidden="true" className="absolute -left-[11px] top-[150px] hidden h-[74px] w-3 rounded-l-lg bg-[var(--frame)] md:block" />
        <span aria-hidden="true" className="absolute -left-[11px] top-[244px] hidden h-[46px] w-3 rounded-l-lg bg-[var(--frame)] md:block" />
        <span aria-hidden="true" className="absolute -right-[11px] top-[200px] hidden h-24 w-3 rounded-r-lg bg-[var(--frame)] md:block" />

        <div className="relative flex flex-col gap-4 md:idots md:gap-5 md:rounded-[40px] md:border-[3px] md:border-white md:px-[26px] md:pb-16 md:pt-6">
          {/* Keyed by path so each page fades up when you arrive on it, but not on every re-render. */}
          <InstallHint />
          <main key={pathname} className="stagger flex flex-col gap-4 md:gap-5">
            <Outlet />
          </main>
          <footer className="hidden flex-wrap md:flex justify-between gap-2 text-[13px] font-extrabold tracking-wide">
            <span>♡ ✿ ☁ MADE WITH BLOOM</span>
            <span>ONE LITTLE STEP AT A TIME</span>
          </footer>
          <span
            aria-hidden="true"
            className="absolute -bottom-[3px] left-1/2 hidden h-[46px] md:flex w-[150px] -translate-x-1/2 justify-center rounded-t-[75px] bg-white pt-2.5"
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
