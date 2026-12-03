import { NavLink } from 'react-router-dom'

const side = (to: string, label: string) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex flex-1 flex-col items-center justify-center font-pixel text-[13px] ${
        isActive ? 'text-pink-deep' : 'text-plum'
      }`
    }
  >
    {label}
  </NavLink>
)

/** Phone bottom bar: today, streaks, raised +, remind, me. */
export function TabBar() {
  return (
    <nav
      aria-label="Tabs"
      className="tabbar fixed inset-x-0 bottom-0 z-30 border-t-[2.5px] border-ink bg-pink-cream pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-16 max-w-md items-center">
        {side('/today', 'today')}
        {side('/streaks', 'streaks')}
        <span className="flex flex-1 justify-center">
          <NavLink
            to="/habits/new"
            aria-label="Add a habit"
            className="-mt-7 flex h-14 w-14 flex-none items-center justify-center rounded-full border-[3px] border-ink bg-pink-deep text-white shadow-[0_0_0_4px_#FFF4F8,0_0_0_6.5px_#F4A6C6]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 4v16M4 12h16" />
            </svg>
          </NavLink>
        </span>
        {side('/reminders', 'remind')}
        {side('/profile', 'me')}
      </div>
    </nav>
  )
}
