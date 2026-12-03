import {
  applyStarter,
  buildHabit,
  clampGoal,
  cleanFolder,
  emptyForm,
  frequencyLabel,
  goalLabel,
  habitToForm,
  STARTERS,
  tapLabel,
  uniqueId,
  validate,
} from './newHabit'
import type { Weekday } from './types'

const NOW = new Date(2026, 11, 3, 10, 0)

describe('validate', () => {
  it('needs a name and at least one day', () => {
    expect(validate(emptyForm())).toEqual({ name: 'give your habit a name' })
    expect(validate({ ...emptyForm(), name: '  ' }).name).toBeDefined()
    expect(validate({ ...emptyForm(), name: 'read', days: [] })).toEqual({ days: 'pick at least one day' })
    expect(validate({ ...emptyForm(), name: 'read' })).toEqual({})
  })
})

describe('applyStarter', () => {
  it('fills name, goal, unit, folder and emoji but keeps color and days', () => {
    const form = { ...emptyForm(), color: '#E4D4FF', days: [1, 2] as Weekday[] }
    const next = applyStarter(form, STARTERS[0])
    expect(next).toMatchObject({ name: 'drink 8 glasses', goal: 8, unit: 'glasses', folder: 'health', emoji: '💧' })
    expect(next.color).toBe('#E4D4FF')
    expect(next.days).toEqual([1, 2])
  })
})

describe('goal helpers', () => {
  it('clamps the goal between 1 and 99', () => {
    expect(clampGoal(0)).toBe(1)
    expect(clampGoal(-4)).toBe(1)
    expect(clampGoal(250)).toBe(99)
    expect(clampGoal(NaN)).toBe(1)
    expect(clampGoal(7.6)).toBe(8)
  })

  it('labels the goal with or without a unit', () => {
    expect(goalLabel(8, 'glasses')).toBe('8 glasses')
    expect(goalLabel(1, '')).toBe('1')
    expect(goalLabel(15, ' min ')).toBe('15 min')
  })
})

describe('folders and labels', () => {
  it('cleans folder text', () => {
    expect(cleanFolder('  Me Time ')).toBe('me time')
    expect(cleanFolder('x'.repeat(40))).toHaveLength(20)
  })

  it('describes the frequency', () => {
    expect(frequencyLabel([])).toBe('pick days')
    expect(frequencyLabel([0, 1, 2, 3, 4, 5, 6])).toBe('daily')
    expect(frequencyLabel([1, 3, 5])).toBe('mon · wed · fri')
  })
})

describe('uniqueId', () => {
  it('slugs the name and avoids clashes', () => {
    expect(uniqueId('Read 20 pages!', [])).toBe('read-20-pages')
    expect(uniqueId('read', ['read'])).toBe('read-2')
    expect(uniqueId('read', ['read', 'read-2'])).toBe('read-3')
    expect(uniqueId('✨', [])).toBe('habit')
  })
})

describe('buildHabit', () => {
  const form = { ...emptyForm(), name: '  read 20 pages ', goal: 20, unit: ' pages ', folder: ' Study ', note: ' calm ' }

  it('builds a clean habit that starts today', () => {
    expect(buildHabit(form, [], NOW)).toEqual({
      id: 'read-20-pages',
      name: 'read 20 pages',
      emoji: '🌸',
      color: '#F4A6C6',
      folder: 'study',
      days: [0, 1, 2, 3, 4, 5, 6],
      reminderTime: '08:00',
      reminderEnabled: true,
      dailyGoal: 20,
      unit: 'pages',
      step: 1,
      oneTap: false,
      flower: 'smile',
      note: 'calm',
      archived: false,
      createdAt: '2026-12-03',
    })
  })

  it('drops the reminder time when the reminder is off', () => {
    const h = buildHabit({ ...form, reminderOn: false }, [], NOW)
    expect(h.reminderTime).toBeNull()
    expect(h.reminderEnabled).toBe(false)
  })

  it('sorts days and falls back to a default folder', () => {
    const h = buildHabit({ ...form, days: [5, 1, 3], folder: '  ' }, [], NOW)
    expect(h.days).toEqual([1, 3, 5])
    expect(h.folder).toBe('self-care')
  })
})

describe('tap options', () => {
  const base = { ...emptyForm(), name: 'study', goal: 60, unit: 'min', step: 15 }

  it('keeps the starter step and shows it', () => {
    const f = applyStarter(emptyForm(), STARTERS[5])
    expect(f).toMatchObject({ goal: 60, step: 15, oneTap: false })
    expect(tapLabel(f)).toBe('+15 min per tap')
  })

  it('labels one tap, plain steps and single-check habits', () => {
    expect(tapLabel({ ...base, oneTap: true })).toBe('one tap')
    expect(tapLabel({ ...base, step: 1 })).toBe('')
    expect(tapLabel({ ...base, goal: 1 })).toBe('')
  })

  it('saves the step, never above the goal, and ignores one-tap for a goal of 1', () => {
    expect(buildHabit(base, [], NOW)).toMatchObject({ dailyGoal: 60, step: 15, oneTap: false })
    expect(buildHabit({ ...base, step: 500 }, [], NOW).step).toBe(60)
    expect(buildHabit({ ...base, oneTap: true }, [], NOW).oneTap).toBe(true)
    expect(buildHabit({ ...base, goal: 1, oneTap: true }, [], NOW).oneTap).toBe(false)
  })

  it('saves the flower, defaulting to the smiley one', () => {
    expect(emptyForm().flower).toBe('smile')
    expect(buildHabit({ ...base, flower: 'rose' }, [], NOW).flower).toBe('rose')
    const old = buildHabit(base, [], NOW)
    delete old.flower
    expect(habitToForm(old).flower).toBe('smile')
    expect(habitToForm({ ...old, flower: 'tulip' }).flower).toBe('tulip')
  })
})
