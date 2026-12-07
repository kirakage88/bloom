import { act, fireEvent, render, screen } from '@testing-library/react'
import { toKey } from '../lib/dates'
import { STORAGE_KEY } from '../lib/storage'
import { DEFAULT_SETTINGS, emptyData, type AppData, type Habit } from '../lib/types'
import { Widget } from './Widget'

const habit = (id: string, over: Partial<Habit> = {}): Habit => ({
  id, name: id, emoji: '🌸', color: '#F4A6C6', folder: 'self-care', days: [0, 1, 2, 3, 4, 5, 6],
  reminderTime: null, reminderEnabled: true, dailyGoal: 1, note: '', archived: false, createdAt: '2026-01-01',
  ...over,
})

const save = (over: Partial<AppData>) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...emptyData(), profile: { name: 'Bun', pinHash: null }, ...over }))

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('Widget', () => {
  it.each([
    ['garden', 'flower garden'],
    ['streak', 'streak garden'],
    ['today', "today's habits"],
    ['alarms', 'alarms'],
  ] as const)('frames the %s widget with its title', (kind, title) => {
    save({ habits: [habit('water')] })
    render(<Widget kind={kind} />)
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
  })

  it('follows changes saved by the main window, without writing anything itself', () => {
    save({ habits: [habit('water')] })
    render(<Widget kind="garden" />)
    save({ habits: [habit('water'), habit('read')] })
    const written = vi.spyOn(Storage.prototype, 'setItem')
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY })))
    expect(screen.getAllByRole('img').map((f) => f.getAttribute('aria-label'))).toEqual(['water: sprout', 'read: sprout'])
    expect(written).not.toHaveBeenCalled()
    written.mockRestore()
  })

  it('sends a tapped habit to the main window instead of saving it', () => {
    const emitTo = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('__TAURI__', { event: { emitTo } })
    save({ habits: [habit('water')] })
    render(<Widget kind="today" />)
    fireEvent.click(screen.getByRole('button', { name: 'water' }))
    expect(emitTo).toHaveBeenCalledWith('main', 'widget-check', { habitId: 'water' })
  })

  it('will not clear a finished multi-step habit', () => {
    save({ habits: [habit('water', { dailyGoal: 8 })], checkins: { water: { [toKey(new Date())]: 8 } } })
    render(<Widget kind="today" />)
    expect(screen.getByRole('button', { name: /water/ })).toBeDisabled()
  })

  it.each(['garden', 'today', 'alarms'] as const)('keeps names off the %s widget when there is a PIN', (kind) => {
    save({
      profile: { name: 'Bun', pinHash: 'salt:hash' },
      habits: [habit('secret')],
      alarms: [
        { id: 'a', label: 'secret', habitId: null, kind: 'recurring', date: null, time: '12:00', days: [0, 1, 2, 3, 4, 5, 6], enabled: true, sound: null, snoozeMinutes: 5, createdAt: '2026-01-01T00:00:00Z' },
      ],
    })
    render(<Widget kind={kind} />)
    expect(document.body.innerHTML).not.toContain('secret')
  })

  it('can be dragged only while unlocked', () => {
    save({})
    const { unmount } = render(<Widget kind="garden" />)
    expect(document.querySelector('[data-tauri-drag-region]')).not.toBeNull()
    unmount()
    save({ settings: { ...DEFAULT_SETTINGS, widgetLocked: true } })
    render(<Widget kind="garden" />)
    expect(document.querySelector('[data-tauri-drag-region]')).toBeNull()
  })

  it('opens the main window from its button', () => {
    const invoke = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('__TAURI__', { core: { invoke } })
    save({})
    render(<Widget kind="streak" />)
    fireEvent.click(screen.getByRole('button', { name: 'Open Bloom' }))
    expect(invoke).toHaveBeenCalledWith('show_window')
  })
})
