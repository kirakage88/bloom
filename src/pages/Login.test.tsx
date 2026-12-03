import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { hashPin } from '../lib/pin'
import { useBloom } from '../store/useBloom'

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

beforeEach(() => {
  localStorage.clear()
  useBloom.setState({ profile: null, unlocked: true })
})

describe('Login page', () => {
  it('defaults to sign up when there is no profile, and has no email, password or Google', () => {
    open('/login')
    expect(screen.getByRole('tab', { name: 'sign up' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('plant your garden')
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/google/i)).not.toBeInTheDocument()
  })

  it('asks for a name before creating a profile', async () => {
    const user = userEvent.setup()
    open('/login')
    await user.click(screen.getByRole('button', { name: /create profile/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/call you/i)
    expect(useBloom.getState().profile).toBeNull()
  })

  it('rejects a malformed PIN', async () => {
    const user = userEvent.setup()
    open('/login')
    await user.type(screen.getByLabelText(/call you/i), 'Bun')
    await user.type(screen.getByLabelText(/PIN lock/i), '12')
    await user.click(screen.getByRole('button', { name: /create profile/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/4 to 6 digits/i)
    expect(useBloom.getState().profile).toBeNull()
  })

  it('creates a profile without a PIN and goes to add habit', async () => {
    const user = userEvent.setup()
    open('/login')
    await user.type(screen.getByLabelText(/call you/i), 'Bun')
    await user.click(screen.getByRole('button', { name: /create profile/i }))
    expect(useBloom.getState().profile).toMatchObject({ name: 'Bun', pinHash: null, createdAt: expect.any(String) })
    expect(await screen.findByRole('heading', { name: 'NEW HABIT!!' })).toBeInTheDocument()
  })

  it('stores only a hash of the PIN, never the PIN', async () => {
    const user = userEvent.setup()
    open('/login')
    await user.type(screen.getByLabelText(/call you/i), 'Bun')
    await user.type(screen.getByLabelText(/PIN lock/i), '4821')
    await user.click(screen.getByRole('button', { name: /create profile/i }))
    await screen.findByRole('heading', { name: 'NEW HABIT!!' })
    const stored = useBloom.getState().profile?.pinHash ?? ''
    expect(stored).not.toBe('')
    expect(stored).not.toContain('4821')
    expect(localStorage.getItem('bloom:data')).not.toContain('"4821"')
  })

  it('shows a sign-up prompt on the log in tab when no profile exists', async () => {
    const user = userEvent.setup()
    open('/login')
    await user.click(screen.getByRole('tab', { name: 'log in' }))
    expect(screen.getByText(/no profile on this device/i)).toBeInTheDocument()
  })

  it('rejects a wrong PIN and unlocks with the right one', async () => {
    const user = userEvent.setup()
    useBloom.setState({ profile: { name: 'Bun', pinHash: await hashPin('4821') }, unlocked: false })
    open('/login')
    expect(screen.getByRole('tab', { name: 'log in' })).toHaveAttribute('aria-selected', 'true')

    await user.type(screen.getByLabelText('PIN'), '0000')
    await user.click(screen.getByRole('button', { name: /unlock/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/doesn't match/i)
    expect(useBloom.getState().unlocked).toBe(false)

    await user.type(screen.getByLabelText('PIN'), '4821')
    await user.click(screen.getByRole('button', { name: /unlock/i }))
    expect(await screen.findByRole('heading', { name: 'MY HABITS!!' })).toBeInTheDocument()
    expect(useBloom.getState().unlocked).toBe(true)
  })

  it('erases everything only after a second confirmation when the PIN is forgotten', async () => {
    const user = userEvent.setup()
    useBloom.setState({ profile: { name: 'Bun', pinHash: await hashPin('4821') }, unlocked: false })
    open('/login')
    await user.click(screen.getByRole('button', { name: /forgot PIN/i }))
    await user.click(screen.getByRole('button', { name: /erase and start over/i }))
    expect(useBloom.getState().profile).not.toBeNull()
    await user.click(screen.getByRole('button', { name: /yes, erase everything/i }))
    expect(useBloom.getState().profile).toBeNull()
    expect(screen.getByRole('tab', { name: 'sign up' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('app page guard', () => {
  it('sends visitors with no profile to the login page', () => {
    open('/today')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('plant your garden')
  })

  it('sends a locked profile to the login page', async () => {
    useBloom.setState({ profile: { name: 'Bun', pinHash: await hashPin('4821') }, unlocked: false })
    open('/streaks')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('welcome back')
  })

  it('lets an unlocked profile through', () => {
    useBloom.setState({ profile: { name: 'Bun', pinHash: null }, unlocked: true })
    open('/streaks')
    expect(screen.getByRole('heading', { name: 'MY STREAKS!!' })).toBeInTheDocument()
  })
})
