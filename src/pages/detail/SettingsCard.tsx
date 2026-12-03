import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip } from '../../components/Chip'
import { Modal } from '../../components/Modal'
import { goalLabel, tapLabel } from '../../lib/newHabit'
import { formatTime } from '../../lib/reminders'
import type { Habit } from '../../lib/types'

const BTN = 'inline-flex min-h-[46px] items-center rounded-full px-[18px] text-[15px] font-extrabold no-underline'

/** Reminder, note and the actions: edit, archive or restore, delete (with a confirmation). */
export function SettingsCard({
  habit,
  editTo,
  onArchive,
  onDelete,
}: {
  habit: Habit
  editTo: string
  onArchive: () => void
  onDelete: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const goal = habit.dailyGoal > 1 ? goalLabel(habit.dailyGoal, habit.unit ?? '') : ''
  const taps = tapLabel({ goal: habit.dailyGoal, unit: habit.unit ?? '', step: habit.step ?? 1, oneTap: !!habit.oneTap })

  return (
    <section aria-labelledby="settings-title" className="flex flex-col gap-2.5 rounded-[28px] border-[2.5px] border-sky-line bg-white p-5">
      <h3 id="settings-title" className="text-[26px] font-normal">
        settings
      </h3>
      <div className="flex flex-wrap items-center gap-2.5">
        {habit.reminderTime && habit.reminderEnabled ? (
          <Chip tone="pink" className="!text-[13px]">
            {formatTime(habit.reminderTime)}
          </Chip>
        ) : null}
        <span className="flex-1 text-sm font-bold text-bluetext">
          {habit.reminderTime && habit.reminderEnabled ? 'reminder' : 'no reminder'}
        </span>
      </div>
      {goal && (
        <p className="text-sm font-bold text-bluetext">
          goal: {goal}
          {taps && ` (${taps})`}
        </p>
      )}
      {habit.note && (
        <p className="rounded-2xl border-2 border-dotted border-sky-line bg-[#F7FAFF] px-3 py-2.5 text-[15px] font-semibold">
          “{habit.note}”
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Link to={editTo} className={`${BTN} border-[2.5px] border-ink bg-sky`}>
          edit habit
        </Link>
        <button type="button" onClick={onArchive} className={`${BTN} border-[2.5px] border-dashed border-sky-line bg-[#F7FAFF]`}>
          {habit.archived ? 'restore' : 'archive'}
        </button>
        <button type="button" onClick={() => setConfirming(true)} className={`${BTN} border-[2.5px] border-transparent text-rasp`}>
          delete
        </button>
      </div>
      {confirming && (
        <Modal title="Delete habit" onClose={() => setConfirming(false)}>
          <h3 className="font-display text-[26px] leading-none text-pink-deep">delete “{habit.name}”?</h3>
          <p className="mt-2 text-sm font-bold text-bluetext">
            this removes the habit and all of its check-ins. it can’t be undone. archive it instead to keep your history.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setConfirming(false)} className="rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum">
              keep it
            </button>
            <button type="button" onClick={onDelete} className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]">
              delete for good
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
