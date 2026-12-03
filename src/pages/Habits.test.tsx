import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import App from '../App'
import { DEFAULT_SETTINGS, type Checkins, type Habit } from '../lib/types'
import { useBloom } from '../store/useBloom'

const NOW = new Date(2026, 11, 3, 10, 0) // Thursday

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

const HABITS = [
  habit('water', { folder: 'health', reminderTime: '08:00', note: 'every 2 hrs' }),
  habit('skincare', { folder: 'self-care', note: 'cleanse, tone, SPF' }),
  habit('journal', { folder: 'self-care', note: '3 things' }),
  habit('pilates', { folder: 'health', days: [1, 3, 5] }),
  habit('nosugar', { name: 'no-sugar month', folder: 'health', archived: true }),
  habit('steps', { name: '10k steps', folder: 'health', archived: true }),
]

function load(habits: Habit[], checkins: Checkins = {}) {
  useBloom.setState({
    profile: { name: 'Bun', pinHash: null },
    unlocked: true,
    habits,
    checkins,
    settings: { ...DEFAULT_SETTINGS },
  })
}

function Where() {
  const { pathname, search } = useLocation()
  return <span data-testid="where">{pathname + search}</span>
}

const open = (path = '/habits') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Where />
    </MemoryRouter>,
  )

const cards = () => screen.queryAllByRole('article')
const cardNames = () => cards().map((c) => within(c).getByRole('heading').textContent)

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe('Habits page', () => {
  it('shows active habits as cards and keeps archived ones out of the grid', () => {
    load(HABITS)
    open()
    expect(cardNames()).toEqual(['water', 'skincare', 'journal', 'pilates'])
    expect(screen.getByRole('link', { name: /plant a new habit/i })).toHaveAttribute('href', '/habits/new')
  })

  it('shows frequency, reminder time with note, streak and last 7 days on a card', () => {
    load(HABITS, { skincare: { '2026-12-02': 1, '2026-12-01': 1 } })
    open()
    const [water, skincare, , pilates] = cards()
    expect(within(water).getByText('daily')).toBeInTheDocument()
    expect(within(water).getByText('8AM · every 2 hrs')).toBeInTheDocument()
    expect(within(pilates).getByText('mon · wed · fri')).toBeInTheDocument()
    expect(within(pilates).getByText('any time')).toBeInTheDocument()
    expect(within(skincare).getByText('♡ 2-day streak')).toBeInTheDocument()
    expect(within(skincare).getByRole('img', { name: 'Last 7 days: 2 of 7 scheduled days done' })).toBeInTheDocument()
    expect(within(water).getByText('♡ start a streak')).toBeInTheDocument()
    expect(within(water).getByRole('link', { name: 'View water' })).toHaveAttribute('href', '/habits/water')
  })

  it('builds folder chips with counts from the habits themselves', () => {
    load([...HABITS, habit('books', { folder: 'reading nook' })])
    open()
    const chips = within(screen.getByRole('group', { name: /filter by folder/i }))
    expect(chips.getByRole('button', { name: 'all · 5' })).toHaveAttribute('aria-pressed', 'true')
    expect(chips.getByRole('button', { name: 'self-care · 2' })).toBeInTheDocument()
    expect(chips.getByRole('button', { name: 'health · 2' })).toBeInTheDocument() // archived not counted
    expect(chips.getByRole('button', { name: 'reading nook · 1' })).toBeInTheDocument()
  })

  it('filters by folder and keeps the choice in the URL, including ?demo', async () => {
    const user = userEvent.setup()
    load(HABITS)
    open('/habits?demo')
    await user.click(screen.getByRole('button', { name: 'self-care · 2' }))
    expect(cardNames()).toEqual(['skincare', 'journal'])
    expect(screen.getByRole('button', { name: 'self-care · 2' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('where')).toHaveTextContent('/habits?demo=&folder=self-care')
    await user.click(screen.getByRole('button', { name: 'all · 4' }))
    expect(cardNames()).toHaveLength(4)
    expect(screen.getByTestId('where')).toHaveTextContent('/habits?demo=')
    expect(screen.getByTestId('where')).not.toHaveTextContent('folder')
  })

  it('restores state from the URL and ignores an unknown folder', () => {
    load(HABITS)
    open('/habits?folder=health&q=wat')
    expect(cardNames()).toEqual(['water'])
    expect(screen.getByRole('searchbox', { name: /search habits/i })).toHaveValue('wat')
  })

  it('treats a folder that no longer exists as "all"', () => {
    load(HABITS)
    open('/habits?folder=nope')
    expect(cardNames()).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'all · 4' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('searches names and notes, and offers a way out when nothing matches', async () => {
    const user = userEvent.setup()
    load(HABITS)
    open()
    const box = screen.getByRole('searchbox', { name: /search habits/i })
    await user.type(box, 'SPF')
    expect(cardNames()).toEqual(['skincare'])
    expect(screen.getByRole('status')).toHaveTextContent('1 habit shown')

    await user.clear(box)
    await user.type(box, 'zzz')
    expect(cards()).toHaveLength(0)
    expect(screen.getByText(/no habits match “zzz”/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear search/i }))
    expect(cardNames()).toHaveLength(4)
    expect(box).toHaveValue('')
  })

  it('invites you to plant a first habit when there are none', () => {
    load([])
    open()
    expect(screen.getByText(/nothing planted yet/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /plant a new habit/i })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: /filter by folder/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /archived/i })).not.toBeInTheDocument()
  })
})

describe('archived banner', () => {
  it('lists archived habits and brings one back from a picker', async () => {
    const user = userEvent.setup()
    load(HABITS)
    open()
    const banner = screen.getByRole('region', { name: 'Archived habits' })
    expect(within(banner).getByText('archived (2)')).toBeInTheDocument()
    expect(within(banner).getByText(/no-sugar month · 10k steps/)).toBeInTheDocument()

    const toggle = within(banner).getByRole('button', { name: 'bring one back' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await user.click(within(banner).getByRole('button', { name: 'Bring back 10k steps' }))
    expect(cardNames()).toContain('10k steps')
    expect(within(banner).getByText('archived (1)')).toBeInTheDocument()
    expect(useBloom.getState().habits.find((h) => h.id === 'steps')?.archived).toBe(false)
  })

  it('brings back the only archived habit in one click and then disappears', async () => {
    const user = userEvent.setup()
    load(HABITS.filter((h) => h.id !== 'steps'))
    open()
    await user.click(screen.getByRole('button', { name: 'Bring back no-sugar month' }))
    expect(cardNames()).toContain('no-sugar month')
    expect(screen.queryByRole('region', { name: 'Archived habits' })).not.toBeInTheDocument()
  })

  it('is hidden when nothing is archived', () => {
    load(HABITS.filter((h) => !h.archived))
    open()
    expect(screen.queryByRole('region', { name: 'Archived habits' })).not.toBeInTheDocument()
  })
})
