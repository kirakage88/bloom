import { bringToFront, desktopNotify, syncDesktopSettings, syncWidgets } from './desktop'
import { notify } from './notify'

function fakeTauri() {
  const invoke = vi.fn().mockResolvedValue(undefined)
  const sendNotification = vi.fn()
  const enable = vi.fn().mockResolvedValue(undefined)
  const disable = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('__TAURI__', { core: { invoke }, notification: { sendNotification }, autostart: { enable, disable } })
  return { invoke, sendNotification, enable, disable }
}

afterEach(() => vi.unstubAllGlobals())

describe('desktop adapter', () => {
  it('does nothing in the browser', async () => {
    expect(desktopNotify.supported()).toBe(false)
    await expect(syncDesktopSettings({ startAtLogin: true, closeToTray: true })).resolves.toBeUndefined()
    expect(() => bringToFront()).not.toThrow()
  })

  it('sends notifications as Windows toasts inside the desktop app', () => {
    const t = fakeTauri()
    expect(notify('⏰ wake up', 'time!')).toBe(true)
    expect(t.sendNotification).toHaveBeenCalledWith({ title: '⏰ wake up', body: 'time!' })
  })

  it('pushes the tray and start-at-login switches down to the native side', async () => {
    const t = fakeTauri()
    await syncDesktopSettings({ startAtLogin: true, closeToTray: true })
    expect(t.invoke).toHaveBeenCalledWith('set_close_to_tray', { enabled: true })
    expect(t.enable).toHaveBeenCalled()
    await syncDesktopSettings({ startAtLogin: false, closeToTray: false })
    expect(t.invoke).toHaveBeenLastCalledWith('set_close_to_tray', { enabled: false })
    expect(t.disable).toHaveBeenCalled()
  })

  it('opens the chosen widgets and closes the rest, even if one fails', async () => {
    const t = fakeTauri()
    t.invoke.mockRejectedValueOnce(new Error('boom'))
    await expect(syncWidgets(['today'])).resolves.toBeUndefined()
    expect(t.invoke.mock.calls.map((c) => c[1])).toEqual([
      { kind: 'garden', enabled: false },
      { kind: 'streak', enabled: false },
      { kind: 'today', enabled: true },
      { kind: 'alarms', enabled: false },
    ])
  })

  it('shows the window when asked, and swallows native errors', async () => {
    const t = fakeTauri()
    bringToFront()
    expect(t.invoke).toHaveBeenCalledWith('show_window')
    t.invoke.mockRejectedValue(new Error('boom'))
    await expect(syncDesktopSettings({ startAtLogin: true, closeToTray: true })).resolves.toBeUndefined()
  })
})
