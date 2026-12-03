import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Checkins, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026.
const NOW = new Date(2026, 11, 3, 10, 0)

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: '07:30',
  reminderEnabled: true,
  dailyGoal: 1,
  note: 'glass skin era',
  archived: false,
  createdAt: '2026-10-01',
  ...over,
})

function open(path: string, habits: Habit[] = [habit()], checkins: Checkins = {}) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits,
    checkins,
    settings: { ...DEFAULT_SETTINGS },
  })
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe('Habit detail', () => {
  it('shows the streak, stats, flower and settings', () => {
    open('/habits/water', [habit()], { water: { '2026-12-03': 1, '2026-12-02': 1, '2026-12-01': 1 } })
    const hero = screen.getByRole('region', { name: 'Habit streak' })
    expect(within(hero).getByText('3 days')).toBeInTheDocument()
    expect(within(hero).getByText(/your longest streak ever/)).toBeInTheDocument()
    expect(screen.getByText('THIS MONTH').closest('div')).toHaveTextContent('3/3')
    expect(screen.getByText('ALL TIME').closest('div')).toHaveTextContent('3')
    expect(screen.getByText('FREEZES LEFT').closest('div')).toHaveTextContent('2')
    const flower = screen.getByRole('region', { name: 'Habit flower' })
    expect(
      within(flower).getByRole('img', { name: 'A sprout flower, 4 more days to grow into a bud' }),
    ).toBeInTheDocument()
    expect(screen.getByText('7:30AM')).toBeInTheDocument()
    expect(screen.getByText('“glass skin era”')).toBeInTheDocument()
  })

  it('says when the best streak is longer than the current one', () => {
    open('/habits/water', [habit()], { water: { '2026-12-03': 1, '2026-11-20': 1, '2026-11-19': 1, '2026-11-18': 1 } })
    expect(screen.getByText('best is 3 ✦ keep going!')).toBeInTheDocument()
  })

  it('grows the flower with the best streak, even after it breaks', () => {
    const days = Object.fromEntries(
      Array.from({ length: 8 }, (_, i) => [`2026-11-${String(i + 1).padStart(2, '0')}`, 1]),
    )
    open('/habits/water', [habit()], { water: days }) // 8 days in a row, long ago: current streak is 0
    expect(screen.getByText('0 days')).toBeInTheDocument()
    const flower = screen.getByRole('region', { name: 'Habit flower' })
    expect(
      within(flower).getByRole('img', { name: 'A bud flower, 22 more days to grow into a full bloom' }),
    ).toBeInTheDocument()
    expect(within(flower).queryByText(/more days/)).not.toBeInTheDocument() // the picture only, no text
  })

  it('shows a full bloom once the best streak reaches 30', () => {
    const days = Object.fromEntries(
      Array.from({ length: 30 }, (_, i) => [`2026-11-${String(i + 1).padStart(2, '0')}`, 1]),
    )
    open('/habits/water', [habit()], { water: days })
    const flower = screen.getByRole('region', { name: 'Habit flower' })
    expect(within(flower).getByRole('img', { name: 'A full bloom flower, fully bloomed' })).toBeInTheDocument()
  })

  it('fixes a missed day from the calendar and back again', async () => {
    const user = userEvent.setup()
    open('/habits/water')
    await user.click(screen.getByRole('button', { name: 'December 1, missed' }))
    expect(useBloom.getState().checkins.water['2026-12-01']).toBe(1)
    expect(screen.getByRole('button', { name: 'December 1, done' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'December 1, done' }))
    expect(useBloom.getState().checkins.water['2026-12-01']).toBeUndefined()
  })

  it('does not let future days be changed, and marks today', () => {
    open('/habits/water')
    expect(screen.getByRole('button', { name: 'December 3, not done yet' })).toHaveAttribute('aria-current', 'date')
    expect(screen.getByLabelText('December 5')).toBeDisabled()
  })

  it('fills a bigger goal fully when a day is fixed', async () => {
    const user = userEvent.setup()
    open('/habits/water', [habit({ dailyGoal: 60, unit: 'min', step: 15 })])
    await user.click(screen.getByRole('button', { name: 'December 2, missed' }))
    expect(useBloom.getState().checkins.water['2026-12-02']).toBe(60)
  })

  it('moves between months, but not before the habit started', async () => {
    const user = userEvent.setup()
    open('/habits/water', [habit({ createdAt: '2026-11-10' })])
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(screen.getByText('nov 2026')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'November 15, missed' })).toBeInTheDocument()
    expect(screen.getByLabelText('November 5')).toBeDisabled() // before it started
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled()
  })

  it('archives and restores', async () => {
    const user = userEvent.setup()
    open('/habits/water')
    await user.click(screen.getByRole('button', { name: 'archive' }))
    expect(useBloom.getState().habits[0].archived).toBe(true)
    expect(screen.getByText('archived · paused')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'restore' }))
    expect(useBloom.getState().habits[0].archived).toBe(false)
  })

  it('deletes after a confirmation and goes back to the habits page', async () => {
    const user = userEvent.setup()
    open('/habits/water', [habit()], { water: { '2026-12-01': 1 } })
    await user.click(screen.getByRole('button', { name: 'delete' }))
    await user.click(screen.getByRole('button', { name: 'keep it' }))
    expect(useBloom.getState().habits).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'delete' }))
    await user.click(screen.getByRole('button', { name: 'delete for good' }))
    expect(useBloom.getState().habits).toHaveLength(0)
    expect(useBloom.getState().checkins.water).toBeUndefined()
    expect(screen.getByRole('heading', { name: 'MY HABITS!!' })).toBeInTheDocument()
  })

  it('shows a friendly message for a habit that does not exist', () => {
    open('/habits/nope')
    expect(screen.getByText('habit not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← all habits' })).toHaveAttribute('href', '/habits')
  })

  it('links from a habit card', async () => {
    const user = userEvent.setup()
    open('/habits')
    await user.click(screen.getByRole('link', { name: 'View water' }))
    expect(screen.getByRole('heading', { name: 'HABIT DIARY!!' })).toBeInTheDocument()
  })
})

describe('Edit habit', () => {
  it('opens the form filled in and saves changes without touching history', async () => {
    const user = userEvent.setup()
    const c = { water: { '2026-12-01': 1 } }
    open('/habits/water/edit', [habit()], c)
    expect(screen.getByRole('heading', { name: 'EDIT HABIT!!' })).toBeInTheDocument()
    expect(screen.getByLabelText('habit name')).toHaveValue('water')
    expect(screen.queryByRole('group', { name: 'Cute starters' })).not.toBeInTheDocument()
    await user.clear(screen.getByLabelText('habit name'))
    await user.type(screen.getByLabelText('habit name'), 'water bottle')
    await user.click(screen.getByRole('button', { name: 'lilac color' }))
    await user.click(screen.getByRole('button', { name: /save/ }))
    const [h] = useBloom.getState().habits
    expect(h).toMatchObject({
      id: 'water',
      name: 'water bottle',
      color: '#E4D4FF',
      createdAt: '2026-10-01',
      archived: false,
    })
    expect(useBloom.getState().checkins).toEqual(c)
    expect(screen.getByRole('heading', { name: 'HABIT DIARY!!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /water bottle/ })).toBeInTheDocument()
  })

  it('changes the flower and keeps the choice pressed', async () => {
    const user = userEvent.setup()
    open('/habits/water/edit')
    expect(screen.getByRole('button', { name: 'smiley flower' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'rose' }))
    expect(screen.getByRole('button', { name: 'rose' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /save/ }))
    expect(useBloom.getState().habits[0].flower).toBe('rose')
    expect(screen.getByRole('img', { name: /sprout flower/ })).toBeInTheDocument()
  })

  it('cancel goes back to the habit', async () => {
    const user = userEvent.setup()
    open('/habits/water/edit')
    await user.click(screen.getByRole('link', { name: 'cancel' }))
    expect(screen.getByRole('heading', { name: 'HABIT DIARY!!' })).toBeInTheDocument()
  })

  it('shows not found for an unknown habit', () => {
    open('/habits/nope/edit')
    expect(screen.getByText('habit not found')).toBeInTheDocument()
  })
})
