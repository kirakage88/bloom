import { Link, useLocation } from 'react-router-dom'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { badgeShelf, totalCheckins } from '../lib/badges'
import { flowerBed } from '../lib/garden'
import { rankHabits } from '../lib/ranking'
import { overallLongestStreak, overallStreak, perfectWeeks } from '../lib/streaks'
import { useFreezes } from '../lib/useFreezes'
import { useToday } from '../lib/useToday'
import { useBloom } from '../store/useBloom'
import { BadgeShelf } from './streaks/BadgeShelf'
import { FlowerGarden } from './streaks/FlowerGarden'
import { GardenSection } from './streaks/GardenSection'
import { Ranking } from './streaks/Ranking'
import { StatTiles, StreakHero } from './streaks/StreakHero'

export default function Streaks() {
  const now = useToday()
  const { search } = useLocation()
  const habits = useBloom((s) => s.habits)
  const checkins = useBloom((s) => s.checkins)
  const { balance: freezes, frozen } = useFreezes(now)

  const current = overallStreak(habits, checkins, now, frozen)
  const longest = Math.max(current, overallLongestStreak(habits, checkins, frozen))

  return (
    <>
      <PageTitle icon={<HeartIcon />}>MY STREAKS!!</PageTitle>
      <Link
        to={`/history${search}`}
        className="inline-flex items-center self-end text-[15px] font-extrabold no-underline"
      >
        see my history →
      </Link>

      <div className="flex flex-wrap gap-[18px]">
        <StreakHero current={current} best={longest} />
        <StatTiles
          longest={longest}
          perfectWeeks={perfectWeeks(habits, checkins, now)}
          checkins={totalCheckins(habits, checkins)}
          freezes={freezes}
        />
      </div>

      <FlowerGarden flowers={flowerBed(habits, checkins, now)} />

      <GardenSection habits={habits} checkins={checkins} now={now} frozen={frozen} />

      <div className="flex flex-wrap items-start gap-[18px]">
        <Ranking ranks={rankHabits(habits, checkins, now)} />
        <BadgeShelf badges={badgeShelf(habits, checkins, now, frozen)} />
      </div>
    </>
  )
}
