/** True inside the Windows desktop app (the Tauri wrapper). Always false in the browser build. */
export const isDesktopApp = (): boolean => typeof window !== 'undefined' && '__TAURI__' in window

/** iPhone, iPod or iPad (iPadOS reports itself as a Mac, so touch support gives it away). */
export function isIOS(nav: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> | undefined =
  typeof navigator === 'undefined' ? undefined : navigator): boolean {
  if (!nav) return false
  if (/iPhone|iPad|iPod/.test(nav.userAgent)) return true
  return nav.platform === 'MacIntel' && nav.maxTouchPoints > 1
}

/** True when the app was opened from the Home Screen rather than from a Safari tab. */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const legacy = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return legacy || (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches)
}

const HINT_KEY = 'bloom:install-hint-dismissed'

/** The add-to-Home-Screen hint shows once on iPhone/iPad Safari, until it is dismissed. */
export function shouldShowInstallHint(): boolean {
  if (!isIOS() || isStandalone()) return false
  try {
    return localStorage.getItem(HINT_KEY) !== '1'
  } catch {
    return true
  }
}

export function dismissInstallHint(): void {
  try {
    localStorage.setItem(HINT_KEY, '1')
  } catch {
    /* private mode: the hint just comes back next visit */
  }
}
