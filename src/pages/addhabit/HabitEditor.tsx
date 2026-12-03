import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { applyStarter, validate, type HabitForm } from '../../lib/newHabit'
import { useBloom } from '../../store/useBloom'
import { GoalField, ReminderField } from './GoalAndReminder'
import { ColorPicker, DayPicker, FIELD_INPUT, FlowerPicker, FolderPicker, LABEL, StarterChips } from './Pickers'
import { PreviewCard, TipCard } from './Preview'

/** The habit form with its live preview. Used to plant a new habit and to edit one. */
export function HabitEditor({
  heading,
  submitLabel,
  initial,
  cancelTo,
  starters = false,
  onSubmit,
}: {
  heading: string
  submitLabel: string
  initial: HabitForm
  cancelTo: string
  /** Cute starters fill in the whole form, so only offer them when planting. */
  starters?: boolean
  onSubmit: (form: HabitForm) => void
}) {
  const habits = useBloom((s) => s.habits)
  const [form, setForm] = useState<HabitForm>(initial)
  const [tried, setTried] = useState(false)

  const patch = (p: Partial<HabitForm>) => setForm((f) => ({ ...f, ...p }))
  const errors = validate(form)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.name || errors.days) return
    onSubmit(form)
  }

  return (
    <div className="flex flex-wrap items-start gap-[22px]">
        <section
          aria-labelledby="plant-title"
          className="min-w-0 flex-[999_1_480px] rounded-[40px] bg-blush p-3 shadow-[0_0_0_3px_#F4A6C6]"
        >
          <form
            onSubmit={submit}
            noValidate
            className="flex flex-col gap-4 rounded-[30px] border-[3px] border-pink bg-pink-cream p-4 text-plum sm:p-6"
          >
            <h2 id="plant-title" className="font-display text-[38px] font-normal leading-none text-pink-deep">
              {heading}
            </h2>

            <div className="flex flex-col gap-2">
              <label htmlFor="habit-name" className={LABEL}>
                habit name
              </label>
              <input
                id="habit-name"
                value={form.name}
                maxLength={40}
                aria-invalid={tried && !!errors.name}
                aria-describedby={tried && errors.name ? 'name-error' : undefined}
                onChange={(e) => patch({ name: e.target.value })}
                placeholder="write a habit ˚✿"
                className={FIELD_INPUT}
              />
              {tried && errors.name && (
                <p id="name-error" role="alert" className="text-sm font-extrabold text-rasp">
                  {errors.name}
                </p>
              )}
              {starters && <StarterChips onPick={(s) => setForm((f) => applyStarter(f, s))} />}
            </div>

            <div className="flex flex-wrap gap-[18px]">
              <ColorPicker value={form.color} onChange={(color) => patch({ color })} />
              <FolderPicker
                value={form.folder}
                used={habits.map((h) => h.folder)}
                onChange={(folder) => patch({ folder })}
              />
            </div>

            <FlowerPicker value={form.flower} color={form.color} onChange={(flower) => patch({ flower })} />

            <div>
              <DayPicker days={form.days} onChange={(days) => patch({ days })} />
              {tried && errors.days && (
                <p role="alert" className="mt-1 text-sm font-extrabold text-rasp">
                  {errors.days}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-[18px]">
              <ReminderField form={form} patch={patch} />
              <GoalField form={form} patch={patch} />
            </div>

            <label htmlFor="habit-note" className={LABEL}>
              little note to future me
            </label>
            <textarea
              id="habit-note"
              rows={2}
              maxLength={80}
              value={form.note}
              onChange={(e) => patch({ note: e.target.value })}
              placeholder="why this habit matters ♡"
              className="rounded-3xl border-[3px] border-pink bg-white px-[18px] py-3 text-base font-semibold text-plum placeholder:text-[#8C6A7C]"
            />

            <div className="flex flex-wrap justify-end gap-2.5">
              <Link
                to={cancelTo}
                className="inline-flex items-center rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum no-underline"
              >
                cancel
              </Link>
              <button
                type="submit"
                className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
              >
                {submitLabel}
              </button>
            </div>
          </form>
        </section>

        <aside aria-label="Live preview" className="flex flex-[1_1_300px] flex-col gap-4">
          <p aria-hidden="true" className="font-pixel text-sm text-wine">
            LIVE PREVIEW
          </p>
          <PreviewCard form={form} />
          <TipCard />
        </aside>
    </div>
  )
}
