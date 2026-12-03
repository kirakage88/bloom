import { desktopNotify } from './desktop'
import { isDesktopApp } from './platform'

/** What the notification adapter needs from the platform. The desktop app can swap in Tauri's. */
export interface NotifyApi {
  supported(): boolean
  permission(): 'granted' | 'denied' | 'default'
  show(title: string, body: string): void
}

export const browserNotify: NotifyApi = {
  supported: () => typeof Notification !== 'undefined',
  permission: () => (typeof Notification === 'undefined' ? 'denied' : Notification.permission),
  show: (title, body) => {
    new Notification(title, { body, icon: `${import.meta.env.BASE_URL}icon.svg` })
  },
}

/** Shows a notification if the platform allows it. Returns whether one was shown. Never throws.
 *  Inside the desktop app it uses Windows toasts; in the browser, the Notifications API. */
export function notify(title: string, body: string, api?: NotifyApi): boolean {
  api ??= isDesktopApp() ? desktopNotify : browserNotify
  if (!api.supported() || api.permission() !== 'granted') return false
  try {
    api.show(title, body)
    return true
  } catch {
    return false
  }
}
