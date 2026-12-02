import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Landing from './Landing'

const setup = () =>
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  )

describe('Landing', () => {
  afterEach(() => vi.useRealTimers())

  it('shows the hero, the three steps and the CTA links', () => {
    setup()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('grow cute little habits')
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(screen.getByRole('link', { name: /start my streak/i })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: /peek inside/i })).toHaveAttribute('href', '/today?demo')
  })

  it('keeps the placeholders the owner has not filled in yet', () => {
    setup()
    expect(screen.getByText('[YOUR SOCIALS HERE]')).toBeInTheDocument()
  })

  it('shows the real date on the sample card, not a hard-coded one', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2027, 2, 9)) // Tuesday 9 March 2027
    setup()
    expect(screen.getByText('Tuesday')).toBeInTheDocument()
    expect(screen.getByText('March')).toBeInTheDocument()
    expect(screen.getByText('9')).toBeInTheDocument()
  })

  it('toggles a sample habit and updates the progress bar', async () => {
    const user = userEvent.setup()
    setup()
    const bar = screen.getByRole('progressbar', { name: /habits done today/i })
    expect(bar).toHaveAttribute('aria-valuenow', '50')
    const habit = screen.getByRole('button', { name: 'gratitude journal' })
    expect(habit).toHaveAttribute('aria-pressed', 'false')
    await user.click(habit)
    expect(habit).toHaveAttribute('aria-pressed', 'true')
    expect(bar).toHaveAttribute('aria-valuenow', '75')
  })

  it('gives the streak garden a text alternative', () => {
    setup()
    expect(screen.getByRole('img', { name: /example streak garden/i })).toBeInTheDocument()
  })
})
