import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { hashPin, verifyPin } from '../lib/pin'
import { DEFAULT_SETTINGS, type Habit, type Profile } from '../lib/types'
import { useBloom } from '../store/useBloom'

// Thursday 3 December 2026.
const NOW = new Date(2026, 11, 3, 10, 0)

const habit: Habit = {
  id: 'water',
  name: 'water',
  emoji: '💧',
  color: '#F4A6C6',
  folder: 'health',
  days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null,
  reminderEnabled: false,
  dailyGoal: 1,
  note: '',
  archived: false,
  createdAt: '2026-10-05',
}

function open(profile: Partial<Profile> = {}) {
  useBloom.setState({
    profile: { name: 'Kira', pinHash: null, createdAt: new Date(2026, 9, 12).toISOString(), ...profile },
    unlocked: true,
    habits: [habit],
    checkins: { water: { '2026-12-03': 1, '2026-12-02': 1 } },
    settings: { ...DEFAULT_SETTINGS },
    alarms: [],
    history: [],
  })
  return render(
    <MemoryRouter initialEntries={['/profile']}>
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

const settings = () => useBloom.getState().settings

describe('Profile card', () => {
  it('shows the name, since when, and the stats', () => {
    open()
    expect(screen.getByRole('heading', { name: 'MY PROFILE!!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Kira' })).toBeInTheDocument()
    expect(screen.getByText('blooming since Oct 2026 ✿')).toBeInTheDocument()
    expect(screen.getByText('♡ 2-day streak')).toBeInTheDocument()
    expect(screen.getByText('1 habit')).toBeInTheDocument()
    expect(screen.getByText('0 badges')).toBeInTheDocument()
  })

  it('changes the picture color', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: 'change picture' }))
    await user.click(screen.getByRole('radio', { name: 'lilac picture' }))
    expect(useBloom.getState().profile?.avatar).toBe('#E4D4FF')
    expect(screen.getByRole('radio', { name: 'lilac picture' })).toHaveAttribute('aria-checked', 'true')
  })

  it('Mochi hops when a new picture color is picked, not when the same one is picked again', async () => {
    const user = userEvent.setup()
    open()
    const mochi = () => screen.getByRole('img', { name: /Mochi/ })
    expect(mochi().getAttribute('class')).not.toContain('mochi-hop')
    await user.click(screen.getByRole('button', { name: 'change picture' }))
    await user.click(screen.getByRole('radio', { name: 'pink picture' }))
    expect(mochi().getAttribute('class')).toContain('mochi-hop')
  })
})

describe('Look and sound', () => {
  it('saves the theme and the switches', async () => {
    const user = userEvent.setup()
    open()
    expect(screen.getByRole('radio', { name: /sky \+ pink/ })).toHaveAttribute('aria-checked', 'true')
    await user.click(screen.getByRole('radio', { name: /lavender dream/ }))
    expect(settings().theme).toBe('lilac')
    await user.click(screen.getByRole('button', { name: 'confetti on check-off' }))
    await user.click(screen.getByRole('button', { name: 'cute sound effects' }))
    await user.click(screen.getByRole('button', { name: 'auto-use streak freeze' }))
    expect(settings()).toMatchObject({ confetti: true, sounds: true, autoStreakFreeze: true })
  })

  it('remembers the days auto-freeze was on, starting today and ending yesterday', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: 'auto-use streak freeze' }))
    expect(settings()).toMatchObject({ autoStreakFreeze: true, freezeFrom: '2026-12-03' })
    await user.click(screen.getByRole('button', { name: 'auto-use streak freeze' }))
    expect(settings()).toMatchObject({ autoStreakFreeze: false, freezeFrom: '2026-12-03', freezeTo: '2026-12-02' })
  })

  it('saves the alarm sound, volume and default snooze', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('radio', { name: 'harp' }))
    expect(settings().alarmSound).toBe('harp')
    fireEvent.change(screen.getByLabelText('volume'), { target: { value: '40' } })
    expect(settings().alarmVolume).toBeCloseTo(0.4)
    await user.selectOptions(screen.getByLabelText('default snooze'), '10')
    expect(settings().snoozeMinutes).toBe(10)
  })

  it('switches the desktop options off in the browser, with a note', () => {
    open()
    expect(screen.getByRole('button', { name: 'Start at login' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Keep running in the tray when closed' })).toBeDisabled()
    expect(screen.getByText(/these need the Windows app/)).toBeInTheDocument()
  })
})

describe('Account', () => {
  it('renames the profile', async () => {
    const user = userEvent.setup()
    open()
    expect(screen.getByRole('button', { name: 'save name' })).toBeDisabled()
    await user.clear(screen.getByLabelText('display name'))
    expect(screen.getByRole('button', { name: 'save name' })).toBeDisabled() // empty
    await user.type(screen.getByLabelText('display name'), 'Mochi')
    await user.click(screen.getByRole('button', { name: 'save name' }))
    expect(useBloom.getState().profile?.name).toBe('Mochi')
    expect(screen.getByRole('heading', { name: 'Mochi' })).toBeInTheDocument()
  })

  it('sets a PIN, then needs it to change or remove', async () => {
    const user = userEvent.setup()
    open()
    expect(screen.getByText('PIN lock: off')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'set a PIN' }))
    const dialog = screen.getByRole('dialog', { name: 'set a PIN' })
    await user.type(within(dialog).getByLabelText('new PIN'), '12')
    await user.click(within(dialog).getByRole('button', { name: 'save PIN' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('4 to 6 digits')
    await user.type(within(dialog).getByLabelText('new PIN'), '34')
    await user.click(within(dialog).getByRole('button', { name: 'save PIN' }))
    await waitFor(() => expect(useBloom.getState().profile?.pinHash).toBeTruthy())
    expect(await verifyPin('1234', useBloom.getState().profile!.pinHash!)).toBe(true)
    expect(screen.getByText('PIN lock: on')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'remove PIN' }))
    const remove = screen.getByRole('dialog', { name: 'remove PIN' })
    await user.type(within(remove).getByLabelText('current PIN'), '0000')
    await user.click(within(remove).getByRole('button', { name: 'remove PIN' }))
    expect(await within(remove).findByRole('alert')).toHaveTextContent('isn’t your current PIN')
    await user.clear(within(remove).getByLabelText('current PIN'))
    await user.type(within(remove).getByLabelText('current PIN'), '1234')
    await user.click(within(remove).getByRole('button', { name: 'remove PIN' }))
    await waitFor(() => expect(useBloom.getState().profile?.pinHash).toBeNull())
  })

  it('changes the PIN with the current one', async () => {
    const user = userEvent.setup()
    open({ pinHash: await hashPin('1234') })
    await user.click(screen.getByRole('button', { name: 'change PIN' }))
    const dialog = screen.getByRole('dialog', { name: 'change PIN' })
    await user.type(within(dialog).getByLabelText('current PIN'), '1234')
    await user.type(within(dialog).getByLabelText('new PIN'), '5678')
    await user.click(within(dialog).getByRole('button', { name: 'save PIN' }))
    await waitFor(async () => expect(await verifyPin('5678', useBloom.getState().profile!.pinHash!)).toBe(true))
  })

  it('exports a backup file', async () => {
    const user = userEvent.setup()
    open()
    let blob: Blob | undefined
    URL.createObjectURL = vi.fn((b: Blob) => ((blob = b), 'blob:x'))
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await user.click(screen.getByRole('button', { name: 'export my data' }))
    expect(click).toHaveBeenCalled()
    expect(blob?.type).toBe('application/json')
    click.mockRestore()
  })

  it('imports a backup only after confirming', async () => {
    const user = userEvent.setup()
    open()
    const backup = JSON.stringify({
      version: 1,
      profile: { name: 'Imported', pinHash: null },
      habits: [habit, { ...habit, id: 'read', name: 'read' }],
      checkins: {},
      alarms: [],
    })
    const input = screen.getByLabelText('Backup file')
    fireEvent.change(input, { target: { files: [new File([backup], 'b.json', { type: 'application/json' })] } })
    const dialog = await screen.findByRole('dialog', { name: 'Import a backup' })
    expect(dialog).toHaveTextContent('2 habits, 0 alarms')
    await user.click(within(dialog).getByRole('button', { name: 'keep mine' }))
    expect(useBloom.getState().profile?.name).toBe('Kira')

    fireEvent.change(input, { target: { files: [new File([backup], 'b.json', { type: 'application/json' })] } })
    await user.click(within(await screen.findByRole('dialog', { name: 'Import a backup' })).getByRole('button', { name: 'replace everything' }))
    expect(useBloom.getState().profile?.name).toBe('Imported')
    expect(useBloom.getState().habits).toHaveLength(2)
  })

  it('refuses a file that is not a backup, changing nothing', async () => {
    open()
    fireEvent.change(screen.getByLabelText('Backup file'), { target: { files: [new File(['hello'], 'x.json')] } })
    expect(await screen.findByRole('alert')).toHaveTextContent('doesn’t look like a Bloom backup')
    expect(useBloom.getState().profile?.name).toBe('Kira')
  })

  it('logs out: keeps the data, and a PIN profile is locked again', async () => {
    const user = userEvent.setup()
    open({ pinHash: await hashPin('1234') })
    await user.click(screen.getByRole('button', { name: 'log out' }))
    expect(useBloom.getState().unlocked).toBe(false)
    expect(useBloom.getState().habits).toHaveLength(1)
    expect(await screen.findByRole('button', { name: /unlock/ })).toBeInTheDocument()
  })

  it('logs out of a profile with no PIN by going to the login page', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: 'log out' }))
    expect(await screen.findByRole('button', { name: /continue/ })).toBeInTheDocument()
    expect(useBloom.getState().habits).toHaveLength(1)
  })
})

describe('Delete account', () => {
  it('wipes everything only after confirming', async () => {
    const user = userEvent.setup()
    open()
    await user.click(screen.getByRole('button', { name: 'delete account' }))
    await user.click(screen.getByRole('button', { name: 'keep it' }))
    expect(useBloom.getState().habits).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'delete account' }))
    await user.click(screen.getByRole('button', { name: 'delete for good' }))
    expect(useBloom.getState().profile).toBeNull()
    expect(useBloom.getState().habits).toEqual([])
    expect(useBloom.getState().checkins).toEqual({})
    expect(await screen.findByRole('button', { name: /create profile/ })).toBeInTheDocument()
  })
})
