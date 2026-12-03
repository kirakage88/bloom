import { Chip, chipTone } from '../../components/Chip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { Switch } from '../../components/Switch'
import { formatTime, reminderMessage, repeatLabel, type ReminderGroupInfo } from '../../lib/reminders'
import type { Habit, ReminderTone } from '../../lib/types'

/** One time-of-day card: each reminder with its time, message and own switch. */
export function GroupCard({
  info,
  index,
  tone,
  onToggle,
}: {
  info: ReminderGroupInfo
  /** Chip colors keep alternating across cards. */
  index: number
  tone: ReminderTone
  onToggle: (h: Habit, on: boolean) => void
}) {
  const id = `group-${info.group}`
  return (
    <PaperCard labelledBy={id} ribbon={info.ribbon} tabs={4}>
      <LabelPill className="!px-3.5 !text-sm">{info.pill}</LabelPill>
      <h2 id={id} className="mb-1 mt-1.5 text-[22px] font-normal leading-[1.1] md:mb-1.5 md:text-[26px]">
        {info.title}
      </h2>
      <ul className="m-0 list-none p-0">
        {info.habits.map((h, i) => (
          <li key={h.id} className="flex items-center gap-2.5 border-b-2 border-dotted border-[#DCE7FF] py-1.5 md:gap-3">
            <Chip tone={chipTone(index + i)} className="min-w-[64px] flex-none text-center !text-[13px] md:min-w-[70px]">
              {formatTime(h.reminderTime!)}
            </Chip>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-extrabold leading-tight">{h.name}</span>
              <span className="text-[13px] font-semibold leading-snug text-bluetext md:text-sm">
                “{reminderMessage(tone, h.name)}” · {repeatLabel(h.days)}
              </span>
            </span>
            <Switch on={h.reminderEnabled} label={`${h.name} reminder`} onChange={(on) => onToggle(h, on)} />
          </li>
        ))}
      </ul>
    </PaperCard>
  )
}
