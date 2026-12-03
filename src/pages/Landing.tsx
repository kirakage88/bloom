import { Link } from 'react-router-dom'
import { GardenBanner } from './landing/GardenBanner'
import { HeroCard } from './landing/HeroCard'
import { LandingHeader } from './landing/LandingHeader'

const FEATURES = [
  {
    pill: 'today',
    title: 'a sweet checklist',
    body: 'all your habits on one page. tap to check off and watch your progress bar fill with butter yellow.',
    ribbon: '#F4A6C6',
  },
  {
    pill: 'reminders',
    title: 'bestie reminders',
    body: '"drink water, babe ♡" — gentle nudges at the times you pick, with snooze and quiet hours.',
    ribbon: '#CFE0FF',
  },
  {
    pill: 'streaks',
    title: 'streaks & badges',
    body: 'a year-long streak garden, streak freezes for rest days, and a badge shelf that fills up at 7, 30 and 100 days.',
    ribbon: '#F4A6C6',
  },
]

const STEPS = [
  { title: 'plant a habit', body: 'pick from cute starters (water, skincare, journaling) or write your own.' },
  { title: 'get a gentle nudge', body: 'set a time and bloom reminds you like a bestie, never like a boss.' },
  { title: 'watch it bloom', body: 'tick it off, keep your streak, and earn sprout, bud and full-bloom badges.' },
]

const CHIP_STYLES = [
  'bg-pink text-[#5C1838] shadow-[0_0_0_1.5px_#E38AB0]',
  'bg-sky text-[#1F336B] shadow-[0_0_0_1.5px_#8FA8E8]',
  'bg-[#FFF1CC] text-[#6A4A00] shadow-[0_0_0_1.5px_#EBCB72]',
]
const CHIPS = ['skincare', 'hydration', 'study', 'journaling', 'pilates', 'reading']

export default function Landing() {
  return (
    <div className="relative overflow-hidden px-5 pb-14 pt-6">
      <LandingHeader />

      <div className="relative mx-auto max-w-[1120px] rounded-[52px] bg-pink p-3.5 shadow-hard">
        <div className="idots stagger relative flex flex-col gap-[46px] rounded-[40px] border-[3px] border-white px-5 pb-[70px] pt-10 sm:px-10">
          <section className="flex flex-wrap items-center gap-9">
            <div className="flex flex-[1_1_420px] flex-col gap-4">
              <span className="flex items-center gap-2 self-start rounded-full border-[2.5px] border-ink bg-white py-0.5 pl-1.5 pr-4 text-sm font-extrabold tracking-wide">
                <span aria-hidden="true" className="h-[22px] w-[22px] rounded-full border-2 border-ink bg-pink" />
                HABIT TRACKER ♡ FOR SOFT GIRLS
              </span>
              <h1 className="text-5xl font-normal leading-[1.02] sm:text-[66px]">
                grow cute little habits, <span className="text-pink-deep">one day at a time</span>
              </h1>
              <p className="max-w-[520px] text-[19px] font-semibold">
                bloom keeps your habits in one sweet checklist, nudges you with gentle reminders, and fills a
                GitHub-style streak garden with pink every day you show up.
              </p>
              <div className="mt-1.5 flex flex-wrap gap-3">
                <Link to="/login" className="btn bg-pink px-[26px] py-3.5 text-lg shadow-hard-sm hover:text-rasp">
                  start my streak ✦
                </Link>
                <Link
                  to="/today?demo"
                  className="btn bg-sky px-[26px] py-3.5 text-lg shadow-[4px_4px_0_#F4A6C6] hover:text-rasp"
                >
                  peek inside
                </Link>
              </div>
              <p className="font-pixel text-sm text-wine">free to start · works on your phone and laptop</p>
            </div>
            <HeroCard />
          </section>

          <section id="features" className="flex flex-col gap-[18px]">
            <div className="flex items-center gap-3 self-center rounded-full border-[2.5px] border-ink bg-white py-1.5 pl-2.5 pr-7 shadow-[4px_4px_0_#CFE0FF]">
              <span aria-hidden="true" className="h-8 w-10 rounded-[9px] border-[2.5px] border-ink bg-pink" />
              <h2 className="font-body text-xl font-extrabold tracking-[1.5px]">WHAT'S INSIDE!!</h2>
            </div>
            <div className="flex flex-wrap gap-[18px]">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="relative flex-[1_1_280px] overflow-hidden rounded-[28px] border-[2.5px] border-sky-line bg-white px-[22px] pb-10 pt-[22px]"
                >
                  <svg width="30" height="44" viewBox="0 0 34 50" className="absolute right-[22px] -top-[3px]" aria-hidden="true">
                    <path d="M2 0h30v48L17 37 2 48z" fill={f.ribbon} stroke="#2B3A6B" strokeWidth="2" />
                  </svg>
                  <span className="inline-block rounded-full border-[2.5px] border-ink px-3.5 text-sm font-extrabold">
                    {f.pill}
                  </span>
                  <h3 className="mb-1.5 mt-2.5 text-[28px] font-normal leading-[1.1]">{f.title}</h3>
                  <p className="text-base font-semibold text-bluetext">{f.body}</p>
                  <div aria-hidden="true" className="absolute inset-x-[22px] bottom-0 flex gap-2">
                    {[0, 1, 2].map((n) => (
                      <span key={n} className="h-3 flex-1 rounded-t-xl bg-[#DCE7FF]" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <GardenBanner />

          <section id="how" className="flex flex-col gap-[18px]">
            <h2 className="text-center text-[40px] font-normal">how it works</h2>
            <ol className="grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4 p-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-[28px] border-[3px] border-pink bg-pink-cream p-5 text-plum">
                  <span className="rounded-full bg-pink-deep px-3.5 font-display text-[22px] text-white">{i + 1}</span>
                  <h3 className="mb-1 mt-2.5 font-body text-xl font-extrabold">{s.title}</h3>
                  <p className="text-[15px] font-semibold">{s.body}</p>
                </li>
              ))}
            </ol>
            <ul aria-label="Example habits" className="flex list-none flex-wrap justify-center gap-2 p-0">
              {CHIPS.map((c, i) => (
                <li
                  key={c}
                  className={`rounded-full border-2 border-white px-3.5 py-0.5 text-sm font-extrabold ${CHIP_STYLES[i % 3]}`}
                >
                  {c}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-[18px] rounded-[30px] border-[2.5px] border-sky-line bg-white p-[30px]">
            <div>
              <h2 className="text-[38px] font-normal leading-[1.1]">ready to bloom, babe?</h2>
              <p className="mt-1.5 text-[17px] font-semibold text-bluetext">
                your first habit takes less than a minute to plant.
              </p>
            </div>
            <Link to="/login" className="btn bg-pink px-7 py-3.5 text-lg shadow-hard-sm hover:text-rasp">
              create my profile ♡
            </Link>
          </section>

          <footer className="flex flex-wrap justify-between gap-2 text-[13px] font-extrabold tracking-wide">
            <span>♡ ✿ ☁ BLOOM · {new Date().getFullYear()}</span>
            <span>[YOUR SOCIALS HERE]</span>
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
    </div>
  )
}
