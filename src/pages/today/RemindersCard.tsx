import { Link } from 'react-router-dom'
import { Chip, chipTone } from '../../components/Chip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { Switch } from '../../components/Switch'
import { formatTime, repeatLabel, toMinutes } from '../../lib/reminders'
import type { Habit } from '../../lib/types'

/** The next few habit reminders, each with its own on/off switch. */
export function RemindersCard({
  habits,
  allReminders,
  onToggle,
}: {
  habits: Habit[]
  /** Master switch from settings. */
  allReminders: boolean
  onToggle: (h: Habit, on: boolean) => void
}) {
  const withTime = habits
    .filter((h) => !h.archived && h.reminderTime)
    .sort((a, b) => toMinutes(a.reminderTime!) - toMinutes(b.reminderTime!))

  return (
    <PaperCard id="reminders" labelledBy="reminders-title" className="flex-[1_1_280px]">
      <LabelPill>daily</LabelPill>
      <h2 id="reminders-title" className="mb-2.5 mt-2 text-[28px] font-normal leading-[1.1]">
        <Link to="/reminders" className="inline-flex items-center text-ink no-underline">
          reminders →
        </Link>
      </h2>
      {!allReminders && (
        <p className="mb-2 text-sm font-bold text-wine">all reminders are paused in settings.</p>
      )}
      {withTime.length === 0 ? (
        <p className="text-[15px] font-semibold text-bluetext">no reminders yet. set a time when you add a habit.</p>
      ) : (
        <ul className="list-none p-0">
          {withTime.slice(0, 4).map((h) => (
            <li key={h.id} className="flex items-center gap-2.5 border-b-2 border-dotted border-[#DCE7FF] py-1">
              <Chip tone={chipTone(habits.indexOf(h))} className="min-w-[62px] flex-none text-center !text-[13px]">
                {formatTime(h.reminderTime!)}
              </Chip>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] font-extrabold">{h.name}</span>
                <span className="text-[13px] font-semibold text-bluetext">{repeatLabel(h.days)}</span>
              </span>
              <Switch on={h.reminderEnabled} label={`${h.name} reminder`} onChange={(on) => onToggle(h, on)} />
            </li>
          ))}
        </ul>
      )}
    </PaperCard>
  )
}
