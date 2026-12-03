import { NavLink } from 'react-router-dom'

const side = (to: string, label: string) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex flex-1 flex-col items-center justify-center font-pixel text-xs ${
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
      className="fixed inset-x-0 bottom-0 z-30 border-t-[2.5px] border-ink bg-pink-cream pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-center">
        {side('/today', 'today')}
        {side('/streaks', 'streaks')}
        <NavLink
          to="/habits/new"
          aria-label="Add a habit"
          className="-mt-8 flex h-16 w-16 flex-none items-center justify-center rounded-full border-[3px] border-ink bg-pink-deep font-display text-4xl text-white shadow-hard-sm transition-transform duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90"
        >
          +
        </NavLink>
        {side('/reminders', 'remind')}
        {side('/profile', 'me')}
      </div>
    </nav>
  )
}
