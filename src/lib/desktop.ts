import type { NotifyApi } from './notify'
import { isDesktopApp } from './platform'
import type { Settings } from './types'
import { WIDGETS, type WidgetKind } from './widgets'

/** The slice of Tauri's global object (`withGlobalTauri`) that Bloom uses. */
interface TauriGlobal {
  core: { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> }
  notification: { sendNotification: (o: { title: string; body: string }) => void }
  autostart: { enable: () => Promise<void>; disable: () => Promise<void> }
  event: {
    emitTo: (target: string, event: string, payload: unknown) => Promise<void>
    listen: (event: string, handler: (e: { payload: unknown }) => void) => Promise<() => void>
  }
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

/** Opens the chosen widget windows and closes the others. Never throws. */
export async function syncWidgets(chosen: readonly WidgetKind[]): Promise<void> {
  for (const { kind } of WIDGETS) {
    try {
      await tauri()?.core.invoke('set_widget', { kind, enabled: chosen.includes(kind) })
    } catch {
      // A widget that cannot open must never break the app or the other widgets.
    }
  }
}

const CHECK_EVENT = 'widget-check'

/** From a widget: ask the main window, which owns the data, to check a habit off. */
export function askToCheck(habitId: string): void {
  void tauri()?.event.emitTo('main', CHECK_EVENT, { habitId }).catch(() => {})
}

/** In the main window: hear those requests. Returns a function that stops listening. */
export function onWidgetCheck(handler: (habitId: string) => void): () => void {
  const listening = tauri()?.event?.listen(CHECK_EVENT, (e) => {
    const id = (e.payload as { habitId?: unknown } | null)?.habitId
    if (typeof id === 'string') handler(id)
  })
  return () => void listening?.then((stop) => stop()).catch(() => {})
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
