import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Checkins, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026.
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

function open(habits: Habit[], checkins: Checkins = {}, settings: Partial<typeof DEFAULT_SETTINGS> = {}) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits,
    checkins,
    settings: { ...DEFAULT_SETTINGS, ...settings },
  })
  return render(
    <MemoryRouter initialEntries={['/streaks']}>
      <App />
    </MemoryRouter>,
  )
}

const days = (...keys: string[]) => Object.fromEntries(keys.map((k) => [k, 1]))

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe('Streaks page with a streak freeze', () => {
  // Done 28 and 29 Nov, missed Mon 30, done 1 to 3 Dec.
  const checkins = { water: days('2026-11-28', '2026-11-29', '2026-12-01', '2026-12-02', '2026-12-03') }

  it('without auto-freeze the missed day breaks the streak and ×2 freezes stay unused', () => {
    open([habit('water')], checkins)
    expect(within(screen.getByRole('region', { name: 'Current streak' })).getByText('3 days')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /streak freeze used/ })).toBeNull()
  })

  it('with auto-freeze on, a freeze covers the missed day: the streak runs on and the garden shows it', () => {
    open([habit('water')], checkins, { autoStreakFreeze: true, freezeFrom: '2026-11-28' })
    // 3 days since the freeze plus 2 before it; the freeze itself adds none.
    expect(within(screen.getByRole('region', { name: 'Current streak' })).getByText('5 days')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mon, Nov 30: streak freeze used, streak kept' })).toBeInTheDocument()
    expect(screen.getByText('×1')).toBeInTheDocument() // one of the two freezes is spent
  })
})

describe('Streaks page', () => {
  it('shows the streak, tiles, garden, ranking and badges', () => {
    open([habit('water'), habit('read')], {
      water: days('2026-12-03', '2026-12-02', '2026-12-01'),
      read: days('2026-12-03'),
    })
    expect(screen.getByRole('heading', { name: 'MY STREAKS!!' })).toBeInTheDocument()
    const hero = screen.getByRole('region', { name: 'Current streak' })
    expect(within(hero).getByText('3 days')).toBeInTheDocument()
    expect(within(hero).getByText(/your longest streak ever/)).toBeInTheDocument()
    expect(screen.getByText('CHECK-INS').closest('div')).toHaveTextContent('4')
    expect(screen.getByText('FREEZES').closest('div')).toHaveTextContent('×2')
    expect(screen.getByRole('group', { name: 'Streak garden' })).toBeInTheDocument()
    expect(screen.getByText('showing: all habits')).toBeInTheDocument()
  })

  it('ranks habits by streak, longest first', () => {
    open([habit('read'), habit('water')], {
      water: days('2026-12-03', '2026-12-02', '2026-12-01'),
      read: days('2026-12-03'),
    })
    const rows = within(screen.getByRole('region', { name: 'streak by habit' })).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('water')
    expect(rows[0]).toHaveTextContent('3 days')
    expect(rows[1]).toHaveTextContent('read')
  })

  it('filters the garden to one habit', async () => {
    const user = userEvent.setup()
    open([habit('water'), habit('read')])
    const filter = screen.getByRole('group', { name: 'Filter by habit' })
    await user.click(within(filter).getByRole('button', { name: 'read' }))
    expect(within(filter).getByRole('button', { name: 'read' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('showing: read')).toBeInTheDocument()
  })

  it('shows locked badges with progress, and earned ones once reached', () => {
    open([habit('water')], { water: days('2026-12-03', '2026-12-02', '2026-12-01') })
    const shelf = screen.getByRole('region', { name: 'badge shelf' })
    expect(within(shelf).getByText('7-day streak').closest('li')).toHaveTextContent('locked: 3 / 7')
    const days7 = Array.from({ length: 7 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`)
    open([habit('water')], { water: days(...days7) })
    const second = screen.getAllByRole('region', { name: 'badge shelf' })[1]
    expect(within(second).getByText('7-day streak').closest('li')).toHaveTextContent('earned')
  })

  it('has friendly empty states with no habits', () => {
    open([])
    expect(screen.getByText(/plant a habit and its streak shows up here/)).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Current streak' })).getByText('0 days')).toBeInTheDocument()
  })

  it('does not list archived habits as chips or in the ranking', () => {
    open([habit('water'), habit('old', { archived: true })])
    const filter = screen.getByRole('group', { name: 'Filter by habit' })
    expect(within(filter).queryByRole('button', { name: 'old' })).not.toBeInTheDocument()
  })
})

describe('flower garden', () => {
  const garden = () => screen.getByRole('region', { name: 'flower garden' })

  it('plants one flower per active habit with its stage', () => {
    open([habit('water'), habit('read'), habit('old', { archived: true })])
    const flowers = within(garden()).getAllByRole('button')
    expect(flowers.map((f) => f.getAttribute('aria-label'))).toEqual(['water: sprout', 'read: sprout'])
    expect(garden()).toHaveTextContent('2 flowers · 0 in full bloom')
  })

  it('shows a tapped flower with a link to its habit', async () => {
    open([habit('water')])
    await userEvent.click(within(garden()).getByRole('button', { name: 'water: sprout' }))
    expect(garden()).toHaveTextContent('7 more days to bud')
    expect(within(garden()).getByRole('link', { name: 'open habit →' })).toHaveAttribute('href', '/habits/water')
  })

  it('invites you to plant one when there are no habits', () => {
    open([])
    expect(within(garden()).getByRole('link', { name: 'plant a habit' })).toHaveAttribute('href', '/habits/new')
  })
})
