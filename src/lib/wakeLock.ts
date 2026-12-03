/** The slice of the Screen Wake Lock API we use, so tests can pass a fake. */
interface Sentinel {
  release(): Promise<void>
  addEventListener(type: 'release', cb: () => void): void
}
export interface WakeLockHost {
  wakeLock?: { request(type: 'screen'): Promise<Sentinel> }
}
export interface VisibilityHost {
  visibilityState: string
  addEventListener(type: 'visibilitychange', cb: () => void): void
  removeEventListener(type: 'visibilitychange', cb: () => void): void
}

export const wakeLockSupported = (nav: WakeLockHost | undefined = typeof navigator === 'undefined' ? undefined : navigator): boolean =>
  !!nav?.wakeLock

/**
 * Keeps the screen on until the returned function is called. The browser drops the lock whenever the
 * page is hidden, so it is asked for again when the page comes back. Returns null when unsupported or
 * refused (low battery, no permission).
 */
export async function holdAwake(
  nav: WakeLockHost | undefined = typeof navigator === 'undefined' ? undefined : navigator,
  doc: VisibilityHost | undefined = typeof document === 'undefined' ? undefined : document,
): Promise<(() => void) | null> {
  if (!nav?.wakeLock) return null
  let sentinel: Sentinel | null = null
  let active = true

  const acquire = async () => {
    try {
      sentinel = await nav.wakeLock!.request('screen')
    } catch {
      sentinel = null
    }
  }
  await acquire()
  if (!sentinel) return null

  const onVisible = () => {
    if (active && doc?.visibilityState === 'visible') void acquire()
  }
  doc?.addEventListener('visibilitychange', onVisible)

  return () => {
    active = false
    doc?.removeEventListener('visibilitychange', onVisible)
    void (sentinel as Sentinel | null)?.release().catch(() => {})
  }
}
