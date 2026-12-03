import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { nextEvent } from '../lib/alarms'
import { formatTime, untilLabel } from '../lib/reminders'
import { soundEngine } from '../lib/sounds'
import { useMinuteClock } from '../lib/useToday'
import { holdAwake } from '../lib/wakeLock'
import { useBloom } from '../store/useBloom'

/**
 * Full-screen "alarm mode" for phones. A web app cannot ring in the background, so this keeps the
 * screen on and the audio unlocked while Bloom stays open (plug the phone in and leave it). The
 * normal alarm runner does the ringing; this screen only keeps the page alive and shows what is next.
 */
export function AlarmMode({ onClose }: { onClose: () => void }) {
  const now = useMinuteClock()
  const alarms = useBloom((s) => s.alarms)
  const settings = useBloom((s) => s.settings)
  const [awake, setAwake] = useState<'pending' | 'on' | 'off'>('pending')
  // The tap that opened this screen is what lets the browser play sound later.
  const [sound] = useState(() => soundEngine.unlock())

  useEffect(() => {
    let release: (() => void) | null = null
    let cancelled = false
    void holdAwake().then((r) => {
      if (cancelled) return r?.()
      release = r
      setAwake(r ? 'on' : 'off')
    })
    return () => {
      cancelled = true
      release?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const next = nextEvent([], alarms, settings, now)

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Alarm mode"
      className="fixed inset-0 z-40 flex flex-col items-center justify-between gap-6 bg-[#141B33] px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center text-[#F4E9F0]"
    >
      <p className="font-pixel text-sm tracking-wide text-[#F4A6C6]">alarm mode ☾</p>

      <div className="flex flex-col items-center gap-3">
        <p className="font-pixel text-[64px] leading-none sm:text-[88px]">{format(now, 'h:mm')}</p>
        <p className="text-lg font-bold">{format(now, 'EEEE, MMM d')}</p>
        <p className="mt-4 text-lg font-extrabold text-[#F4A6C6]">
          {next ? (
            <>
              ⏰ {next.label} · {formatTime(format(next.at, 'HH:mm'))}
              <span className="block text-base font-bold text-[#C9D3EE]">rings {untilLabel(now, next.at)}</span>
            </>
          ) : (
            'no alarms are set'
          )}
        </p>
      </div>

      <div className="flex max-w-sm flex-col items-center gap-3">
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm font-semibold text-[#C9D3EE]">
          <li role="status">
            {awake === 'on' && '✓ the screen will stay on'}
            {awake === 'pending' && 'keeping the screen on…'}
            {awake === 'off' && '! this browser can’t keep the screen on. turn off auto-lock in Settings → Display so bloom stays open.'}
          </li>
          {!sound && <li>! this browser has no sound.</li>}
          <li>plug your phone in, turn the volume up and the silent switch off.</li>
          <li>leave this page open. if bloom closes or the phone sleeps, alarms can’t ring.</li>
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[48px] rounded-full border-[3px] border-[#F4A6C6] px-8 text-base font-extrabold text-[#F4A6C6]"
        >
          leave alarm mode
        </button>
      </div>
    </div>,
    document.body,
  )
}
