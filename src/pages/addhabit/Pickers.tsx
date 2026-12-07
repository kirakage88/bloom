import { useState } from 'react'
import { folderColor } from '../../lib/habits'
import { FlowerDrawing } from '../../components/flower/Flower'
import {
  COLORS,
  DESIGN_FOLDERS,
  FLOWER_KINDS,
  MAX_FOLDER_LENGTH,
  STARTERS,
  cleanFolder,
  type Starter,
} from '../../lib/newHabit'
import type { FlowerKind, Weekday } from '../../lib/types'

export const LABEL = 'text-base font-extrabold'
const FIELD = 'rounded-full border-[3px] border-pink bg-white px-5 font-bold text-plum placeholder:text-[#8C6A7C]'
export const FIELD_INPUT = `min-h-[50px] ${FIELD} text-[17px]`

export function StarterChips({ onPick }: { onPick: (s: Starter) => void }) {
  return (
    <div role="group" aria-label="Cute starters" className="flex flex-wrap items-center gap-x-1.5">
      <span aria-hidden="true" className="text-sm font-bold">
        cute starters:
      </span>
      {STARTERS.map((s) => (
        <button
          key={s.label}
          type="button"
          onClick={() => onPick(s)}
          className="min-h-[44px] rounded-full border-2 border-pink bg-white px-3 text-[13px] font-extrabold text-plum"
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  return (
    <fieldset className="flex flex-1 basis-[200px] flex-col gap-2">
      <legend className={`${LABEL} mb-2`}>color</legend>
      <div className="flex gap-2.5">
        {COLORS.map((c) => {
          const on = value === c.hex
          return (
            <button
              key={c.hex}
              type="button"
              aria-label={`${c.label} color`}
              aria-pressed={on}
              onClick={() => onChange(c.hex)}
              style={{ background: c.hex, boxShadow: `0 0 0 ${on ? 3 : 1.5}px #6B1F45` }}
              className="h-11 w-11 rounded-full border-[3px] border-white"
            />
          )
        })}
      </div>
    </fieldset>
  )
}

/** Which flower the habit grows: a small bud per kind (the full bloom stays a surprise). */
export function FlowerPicker({
  value,
  color,
  onChange,
}: {
  value: FlowerKind
  color: string
  onChange: (kind: FlowerKind) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={`${LABEL} mb-2`}>flower</legend>
      <div className="flex flex-wrap gap-2.5">
        {FLOWER_KINDS.map((f) => {
          const on = value === f.kind
          return (
            <button
              key={f.kind}
              type="button"
              aria-label={f.label}
              aria-pressed={on}
              onClick={() => onChange(f.kind)}
              className={`flex min-h-[44px] items-center justify-center rounded-2xl border-[3px] px-2 pt-1 ${
                on ? 'border-pink-deep bg-pink' : 'border-[#F4C3D6] bg-white'
              }`}
            >
              <FlowerDrawing kind={f.kind} stage="bud" color={color} width={56} />
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Design folders, the ones already in use, and a "+ new" chip that opens a text box. */
export function FolderPicker({
  value,
  used,
  onChange,
}: {
  value: string
  used: string[]
  onChange: (folder: string) => void
}) {
  const [adding, setAdding] = useState(false)
  const options = [...new Set([...DESIGN_FOLDERS, ...used, ...(value ? [value] : [])])]
  const commit = (text: string) => {
    const clean = cleanFolder(text)
    if (clean) onChange(clean)
    setAdding(false)
  }

  return (
    <fieldset className="flex flex-1 basis-[200px] flex-col gap-2">
      <legend className={`${LABEL} mb-2`}>folder</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((f) => {
          const on = value === f
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(f)}
              className={`min-h-[44px] rounded-full border-[2.5px] px-3.5 text-sm font-extrabold ${
                on ? 'border-pink-deep bg-pink-deep text-white' : 'border-pink bg-white text-plum'
              }`}
            >
              <span
                aria-hidden="true"
                style={{ background: folderColor(f) }}
                className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full border border-plum"
              />
              {f}
            </button>
          )
        })}
        {adding ? (
          <input
            autoFocus
            aria-label="New folder name"
            maxLength={MAX_FOLDER_LENGTH}
            placeholder="folder name"
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                commit(e.currentTarget.value)
              }
              if (e.key === 'Escape') setAdding(false)
            }}
            className={`${FIELD} min-h-[44px] w-36 text-sm`}
          />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="min-h-[44px] rounded-full border-[2.5px] border-dashed border-pink bg-white px-3.5 text-sm font-extrabold text-plum"
          >
            + new folder
          </button>
        )}
      </div>
    </fieldset>
  )
}

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function DayPicker({ days, onChange }: { days: Weekday[]; onChange: (days: Weekday[]) => void }) {
  const toggle = (d: Weekday) => onChange(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={`${LABEL} mb-2`}>which days?</legend>
      <div className="flex flex-wrap gap-2">
        {LETTERS.map((l, i) => {
          const on = days.includes(i as Weekday)
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-label={FULL[i]}
              onClick={() => toggle(i as Weekday)}
              className={`h-12 w-12 rounded-2xl border-[3px] text-base font-extrabold ${
                on ? 'border-pink-deep bg-pink text-[#5C1838]' : 'border-[#F4C3D6] bg-white text-plum'
              }`}
            >
              {l}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
