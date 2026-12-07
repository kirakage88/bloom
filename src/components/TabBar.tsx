import { Link, NavLink, useLocation } from 'react-router-dom'

const tab = (active: boolean) =>
  `flex flex-1 flex-col items-center justify-center font-pixel text-[13px] ${active ? 'text-pink-deep' : 'text-plum'}`

const side = (to: string, label: string) => (
  <NavLink to={to} className={({ isActive }) => tab(isActive)}>
    {label}
  </NavLink>
)

/** Phone bottom bar: today, habits, raised +, streaks, remind. Profile is the header's avatar. */
export function TabBar() {
  const { pathname } = useLocation()
  // "habits" stays lit on a habit's detail and edit pages; "+" owns /habits/new.
  const inHabits = pathname.startsWith('/habits') && pathname !== '/habits/new'

  return (
    <nav
      aria-label="Tabs"
      className="tabbar fixed inset-x-0 bottom-0 z-30 border-t-[2.5px] border-ink bg-pink-cream pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-16 max-w-md items-center">
        {side('/today', 'today')}
        <Link to="/habits" aria-current={inHabits ? 'page' : undefined} className={tab(inHabits)}>
          habits
        </Link>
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
        {side('/streaks', 'streaks')}
        {side('/reminders', 'remind')}
      </div>
    </nav>
  )
}
