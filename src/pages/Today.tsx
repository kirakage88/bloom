import { PageTitle } from '../components/PageTitle'
import { useBloom } from '../store/useBloom'
import { toKey } from '../lib/dates'
import { greeting, heartWeek, weekRange } from '../lib/today'
import { isDone, isScheduled, overallLongestStreak, overallStreak, tapStep } from '../lib/streaks'
import { useFreezes } from '../lib/useFreezes'
import { useToday } from '../lib/useToday'
import { BloomedBanner } from './today/BloomedBanner'
import { GardenCard } from './today/GardenCard'
import { HabitsCard } from './today/HabitsCard'
import { HeartWeek } from './today/HeartWeek'
import { RemindersCard } from './today/RemindersCard'
import { RestCard } from './today/RestCard'
import { StatCard } from './today/StatCard'

export default function Today() {
  const now = useToday()
  const todayK = toKey(now)
  const habits = useBloom((s) => s.habits)
  const checkins = useBloom((s) => s.checkins)
  const name = useBloom((s) => s.profile?.name)
  const settings = useBloom((s) => s.settings)
  const { balance, frozen } = useFreezes(now)
  const tapHabit = useBloom((s) => s.tapHabit)
  const logAmount = useBloom((s) => s.logAmount)
  const resetHabit = useBloom((s) => s.resetHabit)
  const setReminderEnabled = useBloom((s) => s.setReminderEnabled)

  const active = habits.filter((h) => !h.archived)
  // The same rule daySummary uses: scheduled today and already planted.
  const todays = active.filter((h) => isScheduled(h, now) && h.createdAt <= todayK)
  const done = todays.filter((h) => isDone(h, checkins, todayK)).length

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-extrabold tracking-wide">WEEK OF {weekRange(now)}</p>
        <p className="font-pixel text-sm text-wine">
          ♡ {greeting(now)}
          {name ? `, ${name}` : ''}
        </p>
      </div>

      <PageTitle
        icon={
          <>
            <svg width="26" height="18" viewBox="0 0 26 18">
              <path d="M2 2l11 9 11-9" fill="none" stroke="#2B3A6B" strokeWidth="2.4" strokeLinejoin="round" />
            </svg>
            <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full border-[2.5px] border-ink bg-white" />
          </>
        }
      >
        MY HABITS!!
      </PageTitle>

      <div className="flex flex-wrap gap-4 md:gap-[18px]">
        <HabitsCard
          all={active}
          todays={todays}
          checkins={checkins}
          now={now}
          done={done}
          onTap={(h) => tapHabit(h.id, todayK, h.dailyGoal, tapStep(h))}
          onLog={(h, amount) => logAmount(h.id, todayK, h.dailyGoal, amount)}
          onReset={(h) => resetHabit(h.id, todayK)}
        />
        <StatCard
          current={overallStreak(habits, checkins, now, frozen)}
          best={overallLongestStreak(habits, checkins, frozen)}
        />
      </div>

      {todays.length > 0 && <BloomedBanner done={done} total={todays.length} />}

      <GardenCard habits={habits} checkins={checkins} now={now} frozen={frozen} />

      <div className="flex flex-wrap gap-4 md:gap-[18px]">
        <RemindersCard
          habits={habits}
          allReminders={settings.remindersEnabled}
          onToggle={(h, on) => setReminderEnabled(h.id, on)}
        />
        <HeartWeek week={heartWeek(habits, checkins, now)} />
        <RestCard isRestDay={active.length > 0 && todays.length === 0} freezes={balance} on={settings.autoStreakFreeze} />
      </div>
    </>
  )
}
