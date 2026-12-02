import { Link } from 'react-router-dom'

const navLink = 'flex items-center rounded-full px-4 text-[15px] font-bold no-underline hover:text-rasp'

export function LandingHeader() {
  return (
    <header className="relative mx-auto mb-6 flex max-w-[1120px] flex-wrap items-center justify-between gap-3.5">
      <Link to="/" className="flex items-center gap-2.5 no-underline">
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
      <nav
        aria-label="Main"
        className="flex flex-wrap gap-1 rounded-full border-[2.5px] border-ink bg-white p-[5px] shadow-hard-sm"
      >
        <a href="#features" className={navLink}>features</a>
        <a href="#how" className={navLink}>how it works</a>
        <a href="#garden" className={navLink}>streak garden</a>
      </nav>
      <div className="flex gap-2">
        <Link to="/login" className="btn bg-white px-[18px] text-[15px] hover:text-rasp">log in</Link>
        <Link to="/login" className="btn bg-pink px-[18px] text-[15px] shadow-hard-xs hover:text-rasp">
          start blooming
        </Link>
      </div>
    </header>
  )
}
