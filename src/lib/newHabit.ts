import { toKey } from './dates'
import { repeatLabel } from './reminders'
import type { FlowerKind, Habit, Weekday } from './types'

export const FLOWER_KINDS: { kind: FlowerKind; label: string }[] = [
  { kind: 'smile', label: 'smiley flower' },
  { kind: 'tulip', label: 'tulip' },
  { kind: 'rose', label: 'rose' },
]

export interface HabitForm {
  name: string
  emoji: string
  color: string
  folder: string
  days: Weekday[]
  reminderOn: boolean
  /** "HH:mm". */
  reminderTime: string
  goal: number
  unit: string
  /** How much one tap adds. */
  step: number
  /** One tap finishes the habit. */
  oneTap: boolean
  flower: FlowerKind
  note: string
}

export interface Starter {
  label: string
  name: string
  emoji: string
  goal: number
  unit: string
  step: number
  folder: string
}

export const STARTERS: Starter[] = [
  { label: 'drink water', name: 'drink 8 glasses', emoji: '💧', goal: 8, unit: 'glasses', step: 1, folder: 'health' },
  { label: 'skincare', name: 'skincare routine', emoji: '🧴', goal: 2, unit: 'times', step: 1, folder: 'self-care' },
  { label: 'journal', name: 'gratitude journal', emoji: '📓', goal: 3, unit: 'things', step: 1, folder: 'self-care' },
  { label: 'read', name: 'read 20 pages', emoji: '📖', goal: 20, unit: 'pages', step: 5, folder: 'study' },
  { label: 'pilates', name: 'pilates / stretch', emoji: '🧘', goal: 15, unit: 'min', step: 5, folder: 'health' },
  { label: 'study', name: 'study session', emoji: '✏️', goal: 60, unit: 'min', step: 15, folder: 'study' },
]

export const COLORS = [
  { label: 'pink', hex: '#F4A6C6' },
  { label: 'sky', hex: '#CFE0FF' },
  { label: 'butter', hex: '#FFE6A8' },
  { label: 'lilac', hex: '#E4D4FF' },
]

export const DESIGN_FOLDERS = ['self-care', 'health', 'study', 'glow-up']

export const MAX_GOAL = 99
export const MAX_FOLDER_LENGTH = 20

export const emptyForm = (): HabitForm => ({
  name: '',
  emoji: '🌸',
  color: COLORS[0].hex,
  folder: 'self-care',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderOn: true,
  reminderTime: '08:00',
  goal: 1,
  unit: '',
  step: 1,
  oneTap: false,
  flower: 'smile',
  note: '',
})

/** Fills the form from a starter, keeping the user's color, days and reminder choices. */
export const applyStarter = (form: HabitForm, s: Starter): HabitForm => ({
  ...form,
  name: s.name,
  emoji: s.emoji,
  goal: s.goal,
  unit: s.unit,
  step: s.step,
  oneTap: false,
  folder: s.folder,
})

export const clampGoal = (n: number): number => Math.min(MAX_GOAL, Math.max(1, Math.round(n) || 1))

/** Folders are free text: trimmed, lower case, short. */
export const cleanFolder = (text: string): string => text.trim().toLowerCase().slice(0, MAX_FOLDER_LENGTH)

/** "+15 min per tap", "one tap", or "" when every tap adds 1. */
export function tapLabel(form: Pick<HabitForm, 'goal' | 'unit' | 'step' | 'oneTap'>): string {
  if (form.goal <= 1) return ''
  if (form.oneTap) return 'one tap'
  const step = Math.min(clampGoal(form.step), form.goal)
  return step > 1 ? `+${goalLabel(step, form.unit)} per tap` : ''
}

/** "8 glasses", or just "8" with no unit. */
export const goalLabel = (goal: number, unit: string): string => `${goal} ${unit.trim()}`.trim()

export interface FormErrors {
  name?: string
  days?: string
}

export function validate(form: HabitForm): FormErrors {
  const errors: FormErrors = {}
  if (!form.name.trim()) errors.name = 'give your habit a name'
  if (form.days.length === 0) errors.days = 'pick at least one day'
  return errors
}

/** Frequency pill text; "pick days" when none are chosen. */
export const frequencyLabel = (days: Weekday[]): string => (days.length === 0 ? 'pick days' : repeatLabel(days))

const slug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30) || 'habit'

/** A unique id from the name: "read" then "read-2", "read-3". */
export function uniqueId(name: string, existing: string[]): string {
  const base = slug(name)
  if (!existing.includes(base)) return base
  let n = 2
  while (existing.includes(`${base}-${n}`)) n++
  return `${base}-${n}`
}

/** The form's fields as habit fields, cleaned up. Shared by planting and editing. */
function habitFields(form: HabitForm): Omit<Habit, 'id' | 'archived' | 'createdAt'> {
  return {
    name: form.name.trim(),
    emoji: form.emoji,
    color: form.color,
    folder: cleanFolder(form.folder) || 'self-care',
    days: [...form.days].sort((a, b) => a - b),
    reminderTime: form.reminderOn ? form.reminderTime : null,
    reminderEnabled: form.reminderOn,
    dailyGoal: clampGoal(form.goal),
    unit: form.unit.trim(),
    step: Math.min(clampGoal(form.step), clampGoal(form.goal)),
    oneTap: form.oneTap && clampGoal(form.goal) > 1,
    flower: form.flower,
    note: form.note.trim(),
  }
}

/** The habit to save. It counts from today, so earlier days are never marked missed. */
export function buildHabit(form: HabitForm, existingIds: string[], now: Date): Habit {
  return {
    ...habitFields(form),
    id: uniqueId(form.name, existingIds),
    archived: false,
    createdAt: toKey(now),
  }
}

/** An existing habit as form values, for editing. */
export const habitToForm = (h: Habit): HabitForm => ({
  name: h.name,
  emoji: h.emoji,
  color: h.color,
  folder: h.folder,
  days: [...h.days],
  reminderOn: h.reminderTime !== null && h.reminderEnabled,
  reminderTime: h.reminderTime ?? '08:00',
  goal: h.dailyGoal,
  unit: h.unit ?? '',
  step: h.step ?? 1,
  oneTap: h.oneTap ?? false,
  flower: h.flower ?? 'smile',
  note: h.note,
})

/** Applies an edit. The id, start date and archived state stay, so history is untouched. */
export const applyForm = (h: Habit, form: HabitForm): Habit => ({
  ...habitFields(form),
  id: h.id,
  archived: h.archived,
  createdAt: h.createdAt,
})
