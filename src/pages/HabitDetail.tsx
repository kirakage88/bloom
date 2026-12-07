import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { daysDone, monthStats } from '../lib/detail'
import { habitLongestStreak, habitStreak } from '../lib/streaks'
import { useFreezes } from '../lib/useFreezes'
import { useToday } from '../lib/useToday'
import { useBloom } from '../store/useBloom'
import { FlowerStageView } from '../components/flower/Flower'
import { MonthCalendar } from './detail/MonthCalendar'
import { NotFound } from './detail/NotFound'
import { SettingsCard } from './detail/SettingsCard'
import { StatTiles, StreakHero } from './detail/StreakHero'

export default function HabitDetail() {
  const { id } = useParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  const now = useToday()
  const habit = useBloom((s) => s.habits.find((h) => h.id === id))
  const checkins = useBloom((s) => s.checkins)
  const { balance: freezes } = useFreezes(now)
  const toggleDay = useBloom((s) => s.toggleDay)
  const setArchived = useBloom((s) => s.setArchived)
  const deleteHabit = useBloom((s) => s.deleteHabit)

  if (!habit) return <NotFound search={search} />

  const streak = habitStreak(habit, checkins, now)
  const best = Math.max(streak, habitLongestStreak(habit, checkins, now))
  const month = monthStats(habit, checkins, now, now)

  return (
    <>
      <PageTitle icon={<HeartIcon />}>HABIT DIARY!!</PageTitle>
      <Link to={`/habits${search}`} className="inline-flex items-center self-start text-[15px] font-extrabold no-underline">
        ← all habits
      </Link>

      <FlowerStageView best={best} color={habit.color} kind={habit.flower} />

      <div className="flex flex-wrap gap-[18px]">
        <StreakHero habit={habit} streak={streak} best={best} />
        <StatTiles
          best={best}
          monthDone={month.done}
          monthTotal={month.total}
          allTime={daysDone(habit, checkins)}
          freezes={freezes}
        />
      </div>

      <div className="flex flex-wrap items-start gap-[18px]">
        <MonthCalendar
          key={habit.id}
          habit={habit}
          checkins={checkins}
          today={now}
          onToggle={(key) => toggleDay(habit.id, key, habit.dailyGoal)}
        />
        <div className="flex flex-[1_1_300px] flex-col gap-[18px]">
          <SettingsCard
            habit={habit}
            editTo={`/habits/${habit.id}/edit${search}`}
            onArchive={() => setArchived(habit.id, !habit.archived)}
            onDelete={() => {
              deleteHabit(habit.id)
              navigate(`/habits${search}`)
            }}
          />
        </div>
      </div>
    </>
  )
}
