import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { soundEngine } from '../../lib/sounds'
import { SNOOZE_CHOICES, validateAlarm, type AlarmForm } from '../../lib/alarms'
import { ALARM_SOUNDS, type AlarmSound, type Habit } from '../../lib/types'
import { DayPicker, FIELD_INPUT, LABEL } from '../addhabit/Pickers'

const SELECT = `${FIELD_INPUT} !min-h-[44px] !text-base`

/** Add or edit an alarm. Works on a draft, so cancel throws the changes away. */
export function AlarmModal({
  initial,
  habits,
  defaultSound,
  volume,
  now,
  editing,
  onSave,
  onDelete,
  onClose,
}: {
  initial: AlarmForm
  habits: Habit[]
  defaultSound: AlarmSound
  volume: number
  now: Date
  editing: boolean
  onSave: (form: AlarmForm) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [form, setForm] = useState(initial)
  const [tried, setTried] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const patch = (p: Partial<AlarmForm>) => setForm((f) => ({ ...f, ...p }))
  const errors = validateAlarm(form, now)
  const invalid = Object.keys(errors).length > 0

  return (
    <Modal title={editing ? 'Edit alarm' : 'New alarm'} onClose={onClose}>
      <h3 className="font-display text-[28px] leading-none text-pink-deep">{editing ? 'edit alarm' : 'new alarm'}</h3>
      {confirming ? (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-base font-bold">delete “{initial.label || 'this alarm'}” for good?</p>
          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setConfirming(false)} className={BTN_LIGHT}>
              keep it
            </button>
            <button type="button" onClick={onDelete} className={BTN_DARK}>
              delete for good
            </button>
          </div>
        </div>
      ) : (
        <form
          noValidate
          className="mt-4 flex flex-col gap-3.5"
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setTried(true)
            if (!invalid) onSave(form)
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="alarm-label" className={LABEL}>
              label
            </label>
            <input
              id="alarm-label"
              value={form.label}
              maxLength={30}
              placeholder="wake up, call mom…"
              onChange={(e) => patch({ label: e.target.value })}
              className={SELECT}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="alarm-habit" className={LABEL}>
              linked habit (optional)
            </label>
            <select
              id="alarm-habit"
              value={form.habitId ?? ''}
              onChange={(e) => patch({ habitId: e.target.value || null })}
              className={SELECT}
            >
              <option value="">none</option>
              {habits.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.emoji} {h.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="alarm-time" className={LABEL}>
              time
            </label>
            <input
              id="alarm-time"
              type="time"
              value={form.time}
              aria-invalid={tried && !!errors.time}
              onChange={(e) => patch({ time: e.target.value })}
              className={SELECT}
            />
            {tried && errors.time && <Error>{errors.time}</Error>}
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-1`}>how often</legend>
            <div role="radiogroup" aria-label="How often" className="flex flex-wrap gap-2">
              {(['recurring', 'once'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={form.kind === k}
                  onClick={() => patch({ kind: k })}
                  className={`min-h-[44px] rounded-full border-[3px] px-4 text-sm font-extrabold ${
                    form.kind === k ? 'border-pink-deep bg-pink-deep text-white' : 'border-pink bg-white text-plum'
                  }`}
                >
                  {k === 'once' ? 'one time' : 'repeats'}
                </button>
              ))}
            </div>
          </fieldset>

          {form.kind === 'once' ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="alarm-date" className={LABEL}>
                date
              </label>
              <input
                id="alarm-date"
                type="date"
                value={form.date}
                aria-invalid={tried && !!errors.date}
                onChange={(e) => patch({ date: e.target.value })}
                className={SELECT}
              />
              {tried && errors.date && <Error>{errors.date}</Error>}
            </div>
          ) : (
            <div>
              <DayPicker days={form.days} onChange={(days) => patch({ days })} />
              {tried && errors.days && <Error>{errors.days}</Error>}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <div className="flex flex-1 basis-[150px] flex-col gap-1.5">
              <label htmlFor="alarm-sound" className={LABEL}>
                sound
              </label>
              <select
                id="alarm-sound"
                value={form.sound ?? ''}
                onChange={(e) => patch({ sound: (e.target.value || null) as AlarmSound | null })}
                className={SELECT}
              >
                <option value="">default ({defaultSound})</option>
                {ALARM_SOUNDS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => soundEngine.preview(form.sound ?? defaultSound, volume)}
                className="min-h-[44px] self-start rounded-full border-2 border-pink bg-white px-3 text-sm font-extrabold"
              >
                ▶ preview
              </button>
            </div>
            <div className="flex flex-1 basis-[150px] flex-col gap-1.5">
              <label htmlFor="alarm-snooze" className={LABEL}>
                snooze
              </label>
              <select
                id="alarm-snooze"
                value={form.snoozeMinutes}
                onChange={(e) => patch({ snoozeMinutes: Number(e.target.value) })}
                className={SELECT}
              >
                {[...new Set([...SNOOZE_CHOICES, form.snoozeMinutes])]
                  .sort((a, b) => a - b)
                  .map((m) => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {editing && onDelete ? (
              <button type="button" onClick={() => setConfirming(true)} className={BTN_LIGHT}>
                delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={onClose} className={BTN_LIGHT}>
                cancel
              </button>
              <button type="submit" className={BTN_DARK}>
                {editing ? 'save' : 'add alarm'}
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  )
}

const BTN_LIGHT = 'rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum'
const BTN_DARK =
  'rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]'

function Error({ children }: { children: string }) {
  return (
    <p role="alert" className="mt-1 text-sm font-extrabold text-rasp">
      {children}
    </p>
  )
}
