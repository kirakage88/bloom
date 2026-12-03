import { useEffect } from 'react'
import { formatTime } from '../lib/reminders'
import { clearMissedNote, dismissAlarm, snoozeAlarm, startAlarmRunner } from '../store/alarmRunner'
import { useBloom } from '../store/useBloom'
import { useRinger } from '../store/useRinger'
import { Modal } from './Modal'

const BTN = 'min-h-[44px] rounded-full border-[3px] px-5 text-base font-extrabold'

/** Runs the alarm clock while the app is open, and shows what is ringing and what was missed. */
export function AlarmRunner() {
  useEffect(() => startAlarmRunner(), [])
  const ringing = useRinger((s) => s.ringing)
  const missed = useRinger((s) => s.missed)
  const alarms = useBloom((s) => s.alarms)

  const rows = ringing.flatMap((r) => {
    const alarm = alarms.find((a) => a.id === r.alarmId)
    return alarm ? [alarm] : []
  })

  return (
    <>
      {missed > 0 && (
        <div
          role="status"
          className="toast-in fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-3xl border-[3px] border-ink bg-white px-4 py-2 text-sm font-extrabold text-ink shadow-hard-xs md:bottom-6"
        >
          <span>
            you missed {missed} {missed === 1 ? 'alarm' : 'alarms'} while bloom was closed ☾
          </span>
          <button
            type="button"
            onClick={clearMissedNote}
            className="min-h-[44px] rounded-full border-2 border-pink bg-pink-cream px-3 text-sm font-extrabold"
          >
            ok
          </button>
        </div>
      )}
      {rows.length > 0 && (
        <Modal title="Alarm ringing" onClose={() => rows.forEach((a) => dismissAlarm(a.id))}>
          <h3 className="font-display text-[28px] leading-none text-pink-deep">
            <span aria-hidden="true" className="bell-wobble">
              ⏰
            </span>{' '}
            ring ring!
          </h3>
          <ul className="m-0 mt-4 flex list-none flex-col gap-4 p-0">
            {rows.map((a) => (
              <li key={a.id} className="flex flex-col gap-2.5 rounded-3xl border-[3px] border-pink bg-white p-4">
                <p className="font-pixel text-[34px] leading-none text-pink-deep">{formatTime(a.time)}</p>
                <p className="text-lg font-extrabold">{a.label}</p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => snoozeAlarm(a.id)}
                    className={`${BTN} border-pink bg-white text-plum`}
                  >
                    snooze {a.snoozeMinutes} min
                  </button>
                  <button
                    type="button"
                    onClick={() => dismissAlarm(a.id)}
                    className={`${BTN} border-white bg-pink-deep text-white shadow-[0_0_0_2.5px_#F4A6C6]`}
                  >
                    dismiss
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  )
}
