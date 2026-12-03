import { isDesktopApp } from './platform'

/** Registers the service worker (offline cache + reminder notifications). Browser production builds only:
 *  the desktop app ships its files inside the installer, so it needs no offline cache. */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || isDesktopApp()) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Offline support is optional; the app works without it.
    })
  })
}
