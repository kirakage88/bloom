import { Link, NavLink } from 'react-router-dom'
import { Mochi } from './Mochi'

const links = [
  { to: '/today', label: 'today' },
  { to: '/habits', label: 'habits' },
  { to: '/streaks', label: 'streaks' },
  { to: '/reminders', label: 'reminders' },
  { to: '/profile', label: 'me' },
]

/** The one shared header, used on every app page. */
export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b-[2.5px] border-ink bg-pink-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2">
        <Link to="/today" className="flex items-center gap-2 font-display text-2xl text-pink-deep">
          <Mochi size={36} />
          bloom
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `flex items-center rounded-full border-2 px-4 font-pixel text-sm ${
                  isActive
                    ? 'border-ink bg-pink text-ink shadow-hard-xs'
                    : 'border-transparent text-plum hover:border-pink-border'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
