import { act, render, screen } from '@testing-library/react'
import { CountUp } from './CountUp'

type Callback = (entries: { isIntersecting: boolean }[]) => void

let observer: { callback: Callback | null }
let frames: ((t: number) => void)[]

function setup(reduce = false, withObserver = true) {
  observer = { callback: null }
  frames = []
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: reduce }))
  vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => frames.push(cb))
  vi.stubGlobal('cancelAnimationFrame', () => {})
  if (withObserver) {
    class FakeObserver {
      constructor(cb: Callback) {
        observer.callback = cb
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver)
  } else {
    vi.stubGlobal('IntersectionObserver', undefined)
  }
}

/** Runs the queued animation frames at time `t`. */
const tickAt = (t: number) =>
  act(() => {
    const queued = frames
    frames = []
    queued.forEach((f) => f(t))
  })

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

afterEach(() => vi.unstubAllGlobals())

describe('CountUp', () => {
  it('is just the number with reduced motion', () => {
    setup(true)
    render(<CountUp value={12} format={days} />)
    expect(screen.getByText('12 days')).toBeInTheDocument()
  })

  it('is just the number when the browser cannot tell what is on screen', () => {
    setup(false, false)
    render(<CountUp value={12} format={days} />)
    expect(screen.getByText('12 days')).toBeInTheDocument()
  })

  it('starts at 0, waits until seen, counts up to the value, and hides the steps from screen readers', () => {
    setup()
    render(<CountUp value={160} format={days} />)
    expect(screen.getByText('0 days')).toBeInTheDocument()
    tickAt(0)
    expect(frames).toHaveLength(0) // not seen yet, so nothing runs

    act(() => observer.callback?.([{ isIntersecting: true }]))
    tickAt(1000) // first frame sets the start time
    tickAt(1350) // halfway-ish
    const mid = Number(screen.getAllByText(/days$/)[0].textContent?.split(' ')[0])
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(160)
    expect(screen.getByText('160 days', { selector: '.sr-only' })).toBeInTheDocument()

    tickAt(2000)
    expect(screen.getByText('160 days')).toBeInTheDocument()
    expect(document.querySelector('.sr-only')).toBeNull()
  })

  it('glides from the old value to a new one', () => {
    setup()
    const { rerender } = render(<CountUp value={12} format={days} />)
    act(() => observer.callback?.([{ isIntersecting: true }]))
    tickAt(0)
    tickAt(5000)
    expect(screen.getByText('12 days')).toBeInTheDocument()

    rerender(<CountUp value={13} format={days} />)
    tickAt(6000)
    tickAt(7000)
    expect(screen.getByText('13 days')).toBeInTheDocument()
  })
})
