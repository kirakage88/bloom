import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion, useInView } from '../lib/motion'

const MAX_MS = 700
const easeOut = (t: number) => 1 - (1 - t) ** 3

/**
 * A number that counts up from 0 the first time it is seen, and glides to a new value when it
 * changes. With reduced motion, or in a browser with no IntersectionObserver, it is simply the
 * number: the text is always the real value in the page, never something to wait for.
 * `format` makes the whole text (say "12 days") so it stays one piece of text.
 */
export function CountUp({ value, format = String }: { value: number; format?: (n: number) => string }) {
  const canAnimate = typeof IntersectionObserver !== 'undefined' && !prefersReducedMotion()
  const [ref, seen] = useInView<HTMLSpanElement>(0.3)
  const [shown, setShown] = useState(canAnimate ? 0 : value)
  const last = useRef(shown)
  const frame = useRef(0)

  useEffect(() => {
    if (!canAnimate || !seen) return
    const from = last.current
    const duration = Math.min(MAX_MS, 200 + Math.abs(value - from) * 30)
    let begin: number | null = null
    const step = (now: number) => {
      begin ??= now
      const t = Math.min(1, (now - begin) / duration)
      last.current = Math.round(from + (value - from) * easeOut(t))
      setShown(last.current)
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [value, seen, canAnimate])

  const text = format(canAnimate ? shown : value)
  const counting = canAnimate && shown !== value
  return (
    <>
      <span ref={ref} aria-hidden={counting || undefined}>
        {text}
      </span>
      {/* While it counts, screen readers get the final number once, not every step. */}
      {counting && <span className="sr-only">{format(value)}</span>}
    </>
  )
}
