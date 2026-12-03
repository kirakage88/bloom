import { act, render, screen } from '@testing-library/react'
import { prefersReducedMotion, useInView } from './motion'

type Callback = (entries: { isIntersecting: boolean }[]) => void

function installObserver() {
  const state: { callback: Callback | null; disconnected: boolean; observed: Element | null } = {
    callback: null,
    disconnected: false,
    observed: null,
  }
  class FakeObserver {
    constructor(cb: Callback) {
      state.callback = cb
    }
    observe(el: Element) {
      state.observed = el
    }
    disconnect() {
      state.disconnected = true
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver)
  return state
}

const setMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: reduce }))

function Probe() {
  const [ref, seen] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} data-testid="box">
      {seen ? 'seen' : 'waiting'}
    </div>
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('prefersReducedMotion', () => {
  it('reads the media query', () => {
    setMotion(true)
    expect(prefersReducedMotion()).toBe(true)
    setMotion(false)
    expect(prefersReducedMotion()).toBe(false)
  })
})

describe('useInView', () => {
  it('waits until the element is on screen, then stays seen', () => {
    setMotion(false)
    const observer = installObserver()
    render(<Probe />)
    expect(screen.getByTestId('box')).toHaveTextContent('waiting')
    expect(observer.observed).toBe(screen.getByTestId('box'))

    act(() => observer.callback?.([{ isIntersecting: false }]))
    expect(screen.getByTestId('box')).toHaveTextContent('waiting')

    act(() => observer.callback?.([{ isIntersecting: true }]))
    expect(screen.getByTestId('box')).toHaveTextContent('seen')
    expect(observer.disconnected).toBe(true)
  })

  it('says "seen" at once under reduced motion', () => {
    setMotion(true)
    installObserver()
    render(<Probe />)
    expect(screen.getByTestId('box')).toHaveTextContent('seen')
  })

  it('says "seen" at once when the browser has no IntersectionObserver', () => {
    setMotion(false)
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Probe />)
    expect(screen.getByTestId('box')).toHaveTextContent('seen')
  })
})
