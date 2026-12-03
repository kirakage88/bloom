import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Checkins, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026, mid-morning.
const NOW = new Date(2026, 11, 3, 10, 0)

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id,
  name: id,
  emoji: '🌸',
  color: '#F4A6C6',
  folder: 'self-care',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: true,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-01-01',
  ...over,
})

function load(habits: Habit[], checkins: Checkins = {}) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits,
    checkins,
    settings: { ...DEFAULT_SETTINGS },
  })
}

const open = () =>
  render(
    <MemoryRouter initialEntries={['/today']}>
      <App />
    </MemoryRouter>,
  )

/** A habit's pill in today's checklist (the garden also has filter chips with habit names). */
const habitRow = (name: RegExp | string) =>
  within(screen.getByRole('region', { name: /today's habits/i })).getByRole('button', { name })
const queryHabitRow = (name: RegExp | string) =>
  within(screen.getByRole('region', { name: /today's habits/i })).queryByRole('button', { name })

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe('Today page', () => {
  it('greets by name and shows the real week', () => {
    load([habit('water')])
    open()
    expect(screen.getByText('WEEK OF NOV 29 TO DEC 5')).toBeInTheDocument()
    expect(screen.getByText(/good morning, Bun/)).toBeInTheDocument()
  })

  it('invites you to plant a habit when there are none', () => {
    load([])
    open()
    expect(screen.getByRole('link', { name: /plant a habit/i })).toHaveAttribute('href', '/habits/new')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('lists only the habits scheduled today', () => {
    load([habit('water'), habit('pilates', { days: [1, 3, 5] })]) // Thursday is 4
    open()
    expect(habitRow(/water/)).toBeInTheDocument()
    expect(queryHabitRow(/pilates/)).not.toBeInTheDocument()
  })

  it('checks a habit off instantly and updates progress and the store', async () => {
    const user = userEvent.setup()
    load([habit('water'), habit('skincare')])
    open()
    const row = habitRow(/water/)
    expect(row).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('0/2 bloomed')).toBeInTheDocument()

    await user.click(row)
    expect(row).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('1/2 bloomed')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /habits done today/i })).toHaveAttribute('aria-valuenow', '50')
    expect(useBloom.getState().checkins.water['2026-12-03']).toBe(1)

    await user.click(row)
    expect(row).toHaveAttribute('aria-pressed', 'false')
    expect(useBloom.getState().checkins.water['2026-12-03']).toBeUndefined()
  })

  it('counts up toward a daily goal above one', async () => {
    const user = userEvent.setup()
    load([habit('water', { dailyGoal: 3 })])
    open()
    const row = habitRow(/water/)
    for (let i = 0; i < 3; i++) {
      await user.click(row)
      await user.click(screen.getByRole('button', { name: '+1' }))
      if (i === 0) {
        expect(row).toHaveTextContent('1/3')
        expect(row).toHaveAttribute('aria-pressed', 'false')
      }
    }
    expect(row).toHaveAttribute('aria-pressed', 'true')
    await user.click(row)
    expect(row).toHaveTextContent('0/3')
  })

  it('opens a log dialog on tap for a big goal and adds a step', async () => {
    const user = userEvent.setup()
    load([habit('study', { dailyGoal: 60, step: 15, unit: 'min' })])
    open()
    await user.click(habitRow(/study/))
    const dialog = screen.getByRole('dialog', { name: 'Log study' })
    expect(dialog).toHaveTextContent('0/60 min so far today')
    await user.click(within(dialog).getByRole('button', { name: '+15 min' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useBloom.getState().checkins.study['2026-12-03']).toBe(15)
    expect(habitRow(/study/)).toHaveTextContent('15/60 min')
  })

  it('logs a custom amount, finishes from the dialog and starts over', async () => {
    const user = userEvent.setup()
    load([habit('study', { dailyGoal: 60, step: 15, unit: 'min' })])
    open()
    await user.click(habitRow(/study/))
    await user.type(screen.getByLabelText(/custom amount/i), '25')
    await user.click(screen.getByRole('button', { name: 'add' }))
    expect(useBloom.getState().checkins.study['2026-12-03']).toBe(25)
    await user.click(habitRow(/study/))
    await user.click(screen.getByRole('button', { name: 'start over' }))
    expect(useBloom.getState().checkins.study['2026-12-03']).toBeUndefined()
    await user.click(habitRow(/study/))
    await user.click(screen.getByRole('button', { name: /^finish/ }))
    expect(useBloom.getState().checkins.study['2026-12-03']).toBe(60)
    expect(habitRow(/study/)).toHaveAttribute('aria-pressed', 'true')
    await user.click(habitRow(/study/)) // a finished habit taps back to zero
    expect(useBloom.getState().checkins.study['2026-12-03']).toBeUndefined()
  })

  it('finishes a big-goal habit when held, without opening the dialog', async () => {
    const user = userEvent.setup()
    load([habit('study', { dailyGoal: 60, step: 15, unit: 'min' })])
    open()
    await user.pointer({ keys: '[MouseLeft>]', target: habitRow(/study/) })
    await new Promise((r) => setTimeout(r, 650))
    await user.pointer({ keys: '[/MouseLeft]' })
    expect(useBloom.getState().checkins.study['2026-12-03']).toBe(60)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the hold ring while pressing and drops it when released early', async () => {
    const user = userEvent.setup()
    load([habit('study', { dailyGoal: 60, step: 15, unit: 'min' }), habit('water')])
    open()
    const row = habitRow(/study/)
    expect(row).toHaveAttribute('data-holding', 'false')
    await user.pointer({ keys: '[MouseLeft>]', target: row })
    expect(row).toHaveAttribute('data-holding', 'true')
    await user.pointer({ keys: '[/MouseLeft]' })
    expect(row).toHaveAttribute('data-holding', 'false')
    expect(useBloom.getState().checkins.study).toBeUndefined()
    // a goal of 1 has nothing to hold for
    await user.pointer({ keys: '[MouseLeft>]', target: habitRow(/water/) })
    expect(habitRow(/water/)).toHaveAttribute('data-holding', 'false')
    await user.pointer({ keys: '[/MouseLeft]' })
  })

  it('checks a one-tap habit off with a single tap', async () => {
    const user = userEvent.setup()
    load([habit('pilates', { dailyGoal: 15, oneTap: true, unit: 'min' })])
    open()
    const row = habitRow(/pilates/)
    expect(row).toHaveTextContent('15 min')
    await user.click(row)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(row).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows the current and best streak', () => {
    load([habit('water')], { water: { '2026-12-02': 1, '2026-12-01': 1, '2026-11-20': 1, '2026-11-19': 1, '2026-11-18': 1 } })
    open()
    expect(screen.getByText('2 days')).toBeInTheDocument()
    expect(screen.getByText(/best is 3/)).toBeInTheDocument()
  })

  it('shows a rest day when nothing is scheduled today', () => {
    load([habit('pilates', { days: [1] })])
    open()
    expect(screen.getByText('rest day')).toBeInTheDocument()
    expect(screen.getByText(/nothing is scheduled today/i)).toBeInTheDocument()
    expect(screen.getByText(/streak freeze ×2 left/)).toBeInTheDocument()
  })

  it('turns a habit reminder on and off', async () => {
    const user = userEvent.setup()
    load([habit('water', { reminderTime: '08:00' })])
    open()
    const card = screen.getByRole('region', { name: /reminders/i })
    expect(within(card).getByText('8AM')).toBeInTheDocument()
    const sw = within(card).getByRole('button', { name: 'water reminder' })
    expect(sw).toHaveAttribute('aria-pressed', 'true')
    await user.click(sw)
    expect(sw).toHaveAttribute('aria-pressed', 'false')
    expect(useBloom.getState().habits[0].reminderEnabled).toBe(false)
  })

  it('shows seven hearts, Sunday first, with today marked', () => {
    load([habit('water')], { water: { '2026-12-01': 1 } })
    open()
    const week = screen.getByRole('region', { name: /heart week/i })
    const items = within(week).getAllByRole('listitem')
    expect(items).toHaveLength(7)
    expect(items[0]).toHaveAccessibleName('Sun: 0 of 1 habits done')
    expect(items[2]).toHaveAccessibleName('Tue: 1 of 1 habits done')
    expect(items[4]).toHaveAttribute('aria-current', 'date')
    expect(items[5]).toHaveAccessibleName('Fri: not yet')
  })
})

describe('streak garden', () => {
  it('describes each day for screen readers and tooltips', () => {
    load([habit('water'), habit('skincare')], { water: { '2026-12-03': 1 } })
    open()
    expect(screen.getByRole('group', { name: 'Streak garden' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thu, Dec 3: 1 of 2 habits done' })).toBeInTheDocument()
  })

  it('shows a tooltip on hover and on focus', async () => {
    const user = userEvent.setup()
    load([habit('water')], { water: { '2026-12-03': 1 } })
    open()
    const cell = screen.getByRole('button', { name: 'Thu, Dec 3: 1 of 1 habits done' })
    await user.hover(cell)
    expect(screen.getByText('Thu, Dec 3: 1 of 1 habits done', { selector: 'div' })).toBeInTheDocument()
    await user.unhover(cell)
    expect(screen.queryByText('Thu, Dec 3: 1 of 1 habits done', { selector: 'div' })).not.toBeInTheDocument()
    cell.focus()
    expect(await screen.findByText('Thu, Dec 3: 1 of 1 habits done', { selector: 'div' })).toBeInTheDocument()
  })

  it('moves between days with the arrow keys', async () => {
    const user = userEvent.setup()
    load([habit('water')])
    open()
    screen.getByRole('button', { name: /Thu, Dec 3:/ }).focus()
    await user.keyboard('{ArrowLeft}') // one week back
    expect(screen.getByRole('button', { name: /Thu, Nov 26:/ })).toHaveFocus()
    await user.keyboard('{ArrowUp}') // one day back
    expect(screen.getByRole('button', { name: /Wed, Nov 25:/ })).toHaveFocus()
  })

  it('filters to a single habit', async () => {
    const user = userEvent.setup()
    load([habit('water'), habit('skincare')], { water: { '2026-12-03': 1 } })
    open()
    const all = screen.getByRole('button', { name: 'all habits' })
    const skincare = screen.getByRole('button', { name: 'skincare' })
    expect(all).toHaveAttribute('aria-pressed', 'true')
    await user.click(skincare)
    expect(skincare).toHaveAttribute('aria-pressed', 'true')
    expect(all).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Thu, Dec 3: 0 of 1 habits done' })).toBeInTheDocument()
  })
})
