import { Link, useLocation } from 'react-router-dom'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { bloomingSince, profileStats } from '../lib/profile'
import { useFreezes } from '../lib/useFreezes'
import { useToday } from '../lib/useToday'
import { useBloom } from '../store/useBloom'
import { AccountCard } from './profile/AccountCard'
import { DangerCard } from './profile/DangerCard'
import { LookCard } from './profile/LookCard'
import { ProfileCard } from './profile/ProfileCard'
import { AlarmSoundCard, DesktopCard } from './profile/SoundAndDesktopCards'
import { WidgetsCard } from './profile/WidgetsCard'

/** A small card pointing to the History page, which is not in the main nav. */
function HistoryLink() {
  const { search } = useLocation()
  return (
    <section
      aria-labelledby="history-link-title"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-[22px] py-4"
    >
      <h2 id="history-link-title" className="text-[22px] font-normal leading-none">
        history
      </h2>
      <p className="flex-1 basis-[220px] text-sm font-semibold text-bluetext">
        every check-in, planted habit and alarm, day by day.
      </p>
      <Link
        to={`/history${search}`}
        className="inline-flex min-h-[44px] items-center rounded-full border-[2.5px] border-ink bg-pink px-[18px] text-[15px] font-extrabold text-ink no-underline"
      >
        see my history →
      </Link>
    </section>
  )
}

export default function Profile() {
  const now = useToday()
  const profile = useBloom((s) => s.profile)
  const habits = useBloom((s) => s.habits)
  const checkins = useBloom((s) => s.checkins)
  const settings = useBloom((s) => s.settings)
  const setProfile = useBloom((s) => s.setProfile)
  const updateSettings = useBloom((s) => s.updateSettings)
  const { frozen } = useFreezes(now)

  // The layout sends anyone without a profile to /login, so this is only a type guard.
  if (!profile) return null

  return (
    <>
      <PageTitle icon={<HeartIcon />}>MY PROFILE!!</PageTitle>
      <div className="flex flex-wrap items-start gap-[18px]">
        <ProfileCard
          profile={profile}
          since={bloomingSince(profile, habits, now)}
          stats={profileStats(habits, checkins, now, frozen)}
          onAvatar={(avatar) => setProfile({ ...profile, avatar })}
        />
        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-[18px]">
          <LookCard settings={settings} onChange={updateSettings} />
          <AlarmSoundCard settings={settings} onChange={updateSettings} />
          <DesktopCard settings={settings} onChange={updateSettings} />
          <WidgetsCard settings={settings} onChange={updateSettings} />
          <HistoryLink />
          <AccountCard key={profile.createdAt ?? profile.name} profile={profile} />
          <DangerCard />
        </div>
      </div>
    </>
  )
}
