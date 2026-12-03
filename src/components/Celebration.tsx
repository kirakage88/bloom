import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { confettiBurst, onHabitDone, type ConfettiPiece } from '../lib/celebrate'
import { prefersReducedMotion } from '../lib/motion'
import { soundEngine } from '../lib/sounds'
import { useBloom } from '../store/useBloom'

const BURST_MS = 1300

/**
 * Reacts when a habit is finished: a soft blip ("cute sounds") and a confetti burst ("confetti"),
 * each only when its switch is on. The check-off itself never waits for either.
 */
export function Celebration() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([])
  const nextId = useRef(0)
  const clear = useRef<number | undefined>(undefined)

  useEffect(() => {
    const off = onHabitDone(() => {
      const { settings } = useBloom.getState()
      if (settings.sounds) soundEngine.blip(settings.alarmVolume * 0.6)
      if (settings.confetti && !prefersReducedMotion()) {
        setPieces(confettiBurst(nextId.current))
        nextId.current += 100
        window.clearTimeout(clear.current)
        clear.current = window.setTimeout(() => setPieces([]), BURST_MS)
      }
    })
    return () => {
      off()
      window.clearTimeout(clear.current)
    }
  }, [])

  if (pieces.length === 0) return null
  return (
    <div aria-hidden="true" data-testid="confetti" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute left-1/2 top-[40%]">
        {pieces.map((p) => (
          <span
            key={p.id}
            className={`confetti-piece absolute block h-2.5 w-2.5 ${p.round ? 'rounded-full' : 'rounded-[3px]'}`}
            style={
              {
                backgroundColor: p.color,
                '--dx': `${p.dx}px`,
                '--dy': `${p.dy}px`,
                '--rot': `${p.rot}deg`,
                '--delay': `${p.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}
