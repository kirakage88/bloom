import type { NotifyApi } from './notify'
import { isDesktopApp } from './platform'
import type { Settings } from './types'

/** The slice of Tauri's global object (`withGlobalTauri`) that Bloom uses. */
interface TauriGlobal {
  core: { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> }
  notification: { sendNotification: (o: { title: string; body: string }) => void }
  autostart: { enable: () => Promise<void>; disable: () => Promise<void> }
}

const tauri = (): TauriGlobal | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__

/** Windows toast notifications through Tauri's notification plugin. Windows needs no permission prompt. */
export const desktopNotify: NotifyApi = {
  supported: () => isDesktopApp() && !!tauri()?.notification,
  permission: () => 'granted',
  show: (title, body) => tauri()?.notification.sendNotification({ title, body }),
}

/** Brings the window forward, e.g. when an alarm rings while Bloom is hidden in the tray. */
export function bringToFront(): void {
  void tauri()?.core.invoke('show_window').catch(() => {})
}

/** Pushes the two desktop switches down to the native side. Never throws. */
export async function syncDesktopSettings(s: Pick<Settings, 'startAtLogin' | 'closeToTray'>): Promise<void> {
  const t = tauri()
  if (!t) return
  try {
    await t.core.invoke('set_close_to_tray', { enabled: s.closeToTray })
    await (s.startAtLogin ? t.autostart.enable() : t.autostart.disable())
  } catch {
    // The switches are best effort; a failure must never break the app.
  }
}
