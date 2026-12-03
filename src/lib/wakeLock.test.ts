import { holdAwake, wakeLockSupported, type VisibilityHost, type WakeLockHost } from './wakeLock'

function fakeDoc(): VisibilityHost & { fire(): void; listeners: number; visibilityState: string } {
  const cbs = new Set<() => void>()
  return {
    visibilityState: 'visible',
    addEventListener: (_t, cb) => void cbs.add(cb),
    removeEventListener: (_t, cb) => void cbs.delete(cb),
    fire: () => cbs.forEach((cb) => cb()),
    get listeners() {
      return cbs.size
    },
  }
}

const fakeNav = (fail = false) => {
  const release = vi.fn().mockResolvedValue(undefined)
  const request = vi.fn(() => (fail ? Promise.reject(new Error('denied')) : Promise.resolve({ release, addEventListener: () => {} })))
  return { nav: { wakeLock: { request } } as WakeLockHost, request, release }
}

describe('wake lock', () => {
  it('reports support', () => {
    expect(wakeLockSupported({})).toBe(false)
    expect(wakeLockSupported(fakeNav().nav)).toBe(true)
  })

  it('returns null when unsupported or refused', async () => {
    expect(await holdAwake({}, fakeDoc())).toBeNull()
    expect(await holdAwake(fakeNav(true).nav, fakeDoc())).toBeNull()
  })

  it('holds the lock, asks again when the page comes back, and lets go on release', async () => {
    const { nav, request, release } = fakeNav()
    const doc = fakeDoc()
    const stop = await holdAwake(nav, doc)
    expect(request).toHaveBeenCalledTimes(1)
    expect(doc.listeners).toBe(1)

    doc.visibilityState = 'hidden'
    doc.fire()
    expect(request).toHaveBeenCalledTimes(1)
    doc.visibilityState = 'visible'
    doc.fire()
    expect(request).toHaveBeenCalledTimes(2)

    stop!()
    expect(release).toHaveBeenCalled()
    expect(doc.listeners).toBe(0)
  })
})
