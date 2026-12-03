import { Link, useLocation } from 'react-router-dom'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { isIOS } from '../lib/platform'
import { groupReminders } from '../lib/reminders'
import { useBloom } from '../store/useBloom'
import { Alarms } from './reminders/Alarms'
import { DeliveryCard } from './reminders/DeliveryCard'
import { GroupCard } from './reminders/GroupCard'
import { NextUp } from './reminders/NextUp'
import { VibeCard } from './reminders/VibeCard'

export default function Reminders() {
  const { search } = useLocation()
  const habits = useBloom((s) => s.habits)
  const settings = useBloom((s) => s.settings)
  const alarms = useBloom((s) => s.alarms)
  const setReminderEnabled = useBloom((s) => s.setReminderEnabled)
  const updateSettings = useBloom((s) => s.updateSettings)
  const groups = groupReminders(habits)

  let seen = 0
  return (
    <>
      <PageTitle icon={<HeartIcon />}>REMINDERS!!</PageTitle>
      {isIOS() && (
        <p
          role="note"
          className="m-0 rounded-[20px] border-2 border-sky-line bg-white p-4 text-sm font-bold leading-snug text-wine"
        >
          On iPhone and iPad, reminders and alarms only ring while Bloom is open, because iOS doesn’t let web apps
          schedule alerts in the background. Keep Bloom open (or on screen) when you need one.
        </p>
      )}
      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="flex min-w-0 flex-[999_1_460px] flex-col gap-[18px]">
          {groups.length === 0 ? (
            <section className="rounded-[28px] border-[2.5px] border-sky-line bg-white p-6">
              <p className="text-base font-bold text-wine">no reminders yet ♡</p>
              <Link
                to={`/habits/new${search}`}
                className="mt-1 inline-flex items-center text-[15px] font-extrabold"
              >
                set a time when you add a habit →
              </Link>
            </section>
          ) : (
            groups.map((g) => {
              const start = seen
              seen += g.habits.length
              return <GroupCard key={g.group} info={g} index={start} tone={settings.tone} onToggle={(h, on) => setReminderEnabled(h.id, on)} />
            })
          )}
          <Alarms />
        </div>
        <aside className="flex flex-[1_1_300px] flex-col gap-[18px]">
          <NextUp habits={habits} alarms={alarms} settings={settings} />
          <VibeCard tone={settings.tone} onChange={(tone) => updateSettings({ tone })} />
          <DeliveryCard settings={settings} onChange={updateSettings} />
        </aside>
      </div>
    </>
  )
}
