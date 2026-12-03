import { Cloud, SkyCard } from '../../components/SkyCard'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { formatTime } from '../../lib/reminders'
import { frequencyLabel, goalLabel, tapLabel, type HabitForm } from '../../lib/newHabit'

/** The habit card as it will look, updated as the form changes. */
export function PreviewCard({ form }: { form: HabitForm }) {
  return (
    <PaperCard as="article" labelledBy="preview-name" ribbon={form.color} className="flex flex-col gap-1.5">
      <LabelPill className="self-start !px-3.5 !text-sm">{frequencyLabel(form.days)}</LabelPill>
      <h3 id="preview-name" className="mt-1 text-[26px] font-normal leading-[1.1]">
        <span aria-hidden="true">{form.emoji} </span>
        {form.name.trim() || 'my new habit'}
      </h3>
      <p className="text-[15px] font-bold text-bluetext">
        goal: {goalLabel(form.goal, form.unit)}
        {tapLabel(form) && ` (${tapLabel(form)})`} · {form.folder || 'no folder'}
      </p>
      <span className="mt-1.5 self-start rounded-full border-2 border-white bg-pink px-3 text-[13px] font-extrabold text-[#5C1838] shadow-[0_0_0_1.5px_#E38AB0]">
        {form.reminderOn ? `reminder ${formatTime(form.reminderTime)} ♡` : 'no reminder'}
      </span>
    </PaperCard>
  )
}

export function TipCard() {
  return (
    <SkyCard switchTone="none" className="min-h-[210px] p-5">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.3l-5.8 3.2 1.4-6.4L2.7 8.7l6.5-.7z"
          fill="#FFE6A8"
          stroke="#2B3A6B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <p className="mt-4 font-pixel text-4xl font-semibold leading-none [text-shadow:3px_3px_0_#4E6CC4]">day 1 ✿</p>
      <p className="mt-2.5 inline-block max-w-[220px] rounded-2xl bg-white px-3 py-1.5 text-sm font-extrabold text-ink">
        tip: start tiny. 1 glass counts. 1 page counts.
      </p>
      <p aria-hidden="true" className="absolute bottom-5 right-5 font-pixel text-2xl">
        ^ ᴗ ^
      </p>
      <Cloud width={100} className="-bottom-1.5 left-[30px]" />
    </SkyCard>
  )
}
