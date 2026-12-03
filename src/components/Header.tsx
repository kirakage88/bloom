import { Link, NavLink, useLocation } from 'react-router-dom'
import { useBloom } from '../store/useBloom'

const LINKS = [
  { to: '/today', label: 'today' },
  { to: '/habits', label: 'habits' },
  { to: '/habits/new', label: '+ add' },
  { to: '/streaks', label: 'streaks' },
  { to: '/reminders', label: 'reminders' },
]

/** The one shared header, used on every app page. */
export function Header() {
  const { pathname } = useLocation()
  const initial = useBloom((s) => s.profile?.name.trim().charAt(0).toUpperCase() || '♡')

  // "habits" stays lit on a habit's detail page; "+" owns /habits/new.
  const isActive = (to: string, routerActive: boolean) =>
    to === '/habits' ? pathname.startsWith('/habits') && pathname !== '/habits/new' : routerActive

  return (
    <header className="relative mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3.5 py-2">
      <Link to="/today" className="flex items-center gap-2.5 no-underline">
        <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" className="md:h-10 md:w-10">
          <path
            d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3.2 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z"
            fill="#F4A6C6"
            stroke="#2B3A6B"
            strokeWidth="1.6"
          />
        </svg>
        <span className="font-display text-[28px] leading-none md:text-4xl">bloom</span>
      </Link>

      <nav
        aria-label="Main"
        className="header-nav hidden flex-wrap gap-1 rounded-full border-[2.5px] border-ink bg-white p-[5px] shadow-hard-sm md:flex"
      >
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to !== '/habits'}
            className={({ isActive: routerActive }) =>
              `flex items-center rounded-full px-4 text-[15px] font-extrabold no-underline ${
                isActive(l.to, routerActive) ? 'bg-pink text-[#5C1838]' : 'text-ink hover:text-rasp'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <Link
          to="/reminders"
          aria-label="Reminders"
          className="hidden h-[46px] w-[46px] items-center justify-center rounded-2xl border-[2.5px] border-ink bg-white shadow-hard-xs md:flex"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B3A6B" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
          </svg>
        </Link>
        <Link
          to="/profile"
          aria-label="Profile"
          className={`flex h-[46px] w-[46px] items-center justify-center rounded-full border-[2.5px] border-ink font-display text-xl text-ink no-underline ${
            pathname === '/profile' ? 'bg-pink' : 'bg-[#FFE0EC]'
          }`}
        >
          {initial}
        </Link>
      </div>
    </header>
  )
}
