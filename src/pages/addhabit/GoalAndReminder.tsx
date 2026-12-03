import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { Switch } from '../../components/Switch'
import { MAX_GOAL, clampGoal, goalLabel, type HabitForm } from '../../lib/newHabit'
import { FIELD_INPUT, LABEL } from './Pickers'

type Patch = (p: Partial<HabitForm>) => void

export function ReminderField({ form, patch }: { form: HabitForm; patch: Patch }) {
  return (
    <div className="flex flex-1 basis-[200px] flex-col gap-2">
      <label htmlFor="remind-at" className={LABEL}>
        remind me at
      </label>
      <div className="flex items-center gap-3">
        <input
          id="remind-at"
          type="time"
          value={form.reminderTime}
          disabled={!form.reminderOn}
          onChange={(e) => e.target.value && patch({ reminderTime: e.target.value })}
          className={`${FIELD_INPUT} !px-4 !text-base disabled:opacity-50`}
        />
        <Switch on={form.reminderOn} onChange={(reminderOn) => patch({ reminderOn })} label="Reminder" />
      </div>
    </div>
  )
}

const STEP = 'h-11 w-11 rounded-full text-[22px] font-extrabold disabled:opacity-40'

export function GoalField({ form, patch }: { form: HabitForm; patch: Patch }) {
  return (
    <div className="flex flex-1 basis-[200px] flex-col gap-2">
      <span id="goal-label" className={LABEL}>
        daily goal
      </span>
      <div role="group" aria-labelledby="goal-label" className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Less"
          disabled={form.goal <= 1}
          onClick={() => patch({ goal: clampGoal(form.goal - 1) })}
          className={`${STEP} border-[3px] border-pink bg-white text-plum`}
        >
          –
        </button>
        <span aria-live="polite" className="min-w-[88px] text-center font-display text-[26px] text-pink-deep">
          {form.goal}
        </span>
        <button
          type="button"
          aria-label="More"
          disabled={form.goal >= MAX_GOAL}
          onClick={() => patch({ goal: clampGoal(form.goal + 1) })}
          className={`${STEP} border-[3px] border-white bg-pink-deep text-white shadow-[0_0_0_2.5px_#F4A6C6]`}
        >
          +
        </button>
      </div>
      <label htmlFor="goal-unit" className="text-sm font-bold">
        unit (optional)
      </label>
      <input
        id="goal-unit"
        value={form.unit}
        maxLength={12}
        placeholder="glasses, pages, min…"
        onChange={(e) => patch({ unit: e.target.value })}
        className={`${FIELD_INPUT} !min-h-[44px] !text-base`}
      />
      <TapButton form={form} patch={patch} />
    </div>
  )
}

const optionClass = (on: boolean) =>
  `flex cursor-pointer flex-col gap-2 rounded-3xl border-[3px] p-4 ${
    on ? 'border-pink-deep bg-white' : 'border-pink bg-white/60'
  }`

/** One line under the goal that says how taps count, and opens the modal to change it. */
function TapButton({ form, patch }: { form: HabitForm; patch: Patch }) {
  const [open, setOpen] = useState(false)
  const step = Math.min(clampGoal(form.step), form.goal)
  const summary =
    form.goal <= 1
      ? 'a goal of 1 is already one tap'
      : form.oneTap
        ? 'one tap finishes it'
        : `+${goalLabel(step, form.unit)} per tap · ${Math.ceil(form.goal / step)} taps`
  return (
    <>
      <button
        type="button"
        disabled={form.goal <= 1}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="min-h-[44px] rounded-full border-[2.5px] border-dashed border-pink bg-white px-4 text-left text-sm font-extrabold text-plum disabled:opacity-60"
      >
        tap options <span className="font-bold text-bluetext">· {summary}</span>
      </button>
      {open && (
        <TapModal
          form={form}
          onSave={(p) => {
            patch(p)
            setOpen(false)
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

/** Edits a draft, so cancel throws the changes away. */
function TapModal({
  form,
  onSave,
  onClose,
}: {
  form: HabitForm
  onSave: (p: Pick<HabitForm, 'step' | 'oneTap'>) => void
  onClose: () => void
}) {
  const [oneTap, setOneTap] = useState(form.oneTap)
  const [step, setStep] = useState(String(Math.min(clampGoal(form.step), form.goal)))
  const stepNum = Math.min(clampGoal(Number(step)), form.goal)
  const taps = Math.ceil(form.goal / stepNum)
  const unit = form.unit.trim()

  return (
    <Modal title="Tap options" onClose={onClose}>
      <h3 className="font-display text-[28px] leading-none text-pink-deep">tap options</h3>
      <p className="mt-1 text-sm font-bold text-bluetext">
        your goal is {goalLabel(form.goal, form.unit)}. how should a tap count?
      </p>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation() // React events bubble out of portals into the page form
          onSave({ oneTap, step: stepNum })
        }}
      >
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">How a tap counts</legend>
          <label className={optionClass(!oneTap)}>
            <span className="flex items-center gap-2 font-extrabold">
              <input
                type="radio"
                name="tap-mode"
                checked={!oneTap}
                onChange={() => setOneTap(false)}
                className="h-5 w-5 accent-pink-deep"
              />
              add a bit each tap
            </span>
            {!oneTap && (
              <span className="flex flex-col gap-1.5 pl-7">
                <span className="text-sm font-bold">each tap adds{unit && ` (${unit})`}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={form.goal}
                  aria-label="Each tap adds"
                  value={step}
                  onChange={(e) => setStep(e.target.value)}
                  className={`${FIELD_INPUT} !min-h-[44px] !text-base`}
                />
                <span className="text-sm font-bold text-bluetext">
                  {taps === 1 ? 'done in 1 tap' : `done in ${taps} taps`}
                </span>
              </span>
            )}
          </label>
          <label className={optionClass(oneTap)}>
            <span className="flex items-center gap-2 font-extrabold">
              <input
                type="radio"
                name="tap-mode"
                checked={oneTap}
                onChange={() => setOneTap(true)}
                className="h-5 w-5 accent-pink-deep"
              />
              finish with one tap
            </span>
            <span className="pl-7 text-sm font-bold text-bluetext">
              one tap marks the whole {goalLabel(form.goal, form.unit)} as done
            </span>
          </label>
        </fieldset>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum"
          >
            cancel
          </button>
          <button
            type="submit"
            className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
          >
            save
          </button>
        </div>
      </form>
    </Modal>
  )
}
