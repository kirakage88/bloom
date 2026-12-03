import { useMemo, useState } from 'react'
import { Chip, chipTone } from '../../components/Chip'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { Switch } from '../../components/Switch'
import {
  alarmToForm,
  alarmWhen,
  applyAlarmForm,
  buildAlarm,
  emptyAlarmForm,
  nextRing,
  type AlarmForm,
} from '../../lib/alarms'
import { AlarmMode } from '../../components/AlarmMode'
import { downloadText } from '../../lib/download'
import { calendarEvents, toIcs } from '../../lib/ics'
import { formatTime, untilLabel } from '../../lib/reminders'
import { useMinuteClock } from '../../lib/useToday'
import type { Alarm } from '../../lib/types'
import { useBloom } from '../../store/useBloom'
import { AlarmModal } from './AlarmModal'

const SECONDARY = 'min-h-[44px] rounded-full border-2 border-sky-line bg-white px-4 text-sm font-extrabold text-ink'

type Dialog ={ alarm: Alarm | null; form: AlarmForm } | null

/** The status line under an alarm: when it repeats and when it rings next. */
function status(a: Alarm, now: Date): string {
  const when = alarmWhen(a)
  if (!a.enabled) return `${when} · off`
  const next = nextRing(a, now)
  if (next) return `${when} · rings ${untilLabel(now, next)}`
  return a.kind === 'once' ? `${when} · already passed` : `${when} · rings later`
}

/** Standalone alarms: a list with switches, and a form to add or edit one. */
export function Alarms() {
  const now = useMinuteClock()
  const alarms = useBloom((s) => s.alarms)
  const allHabits = useBloom((s) => s.habits)
  const habits = useMemo(() => allHabits.filter((h) => !h.archived), [allHabits])
  const settings = useBloom((s) => s.settings)
  const { addAlarm, updateAlarm, deleteAlarm, setAlarmEnabled } = useBloom.getState()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [alarmMode, setAlarmMode] = useState(false)
  const [calendarNote, setCalendarNote] = useState('')

  /** Alarms plus habit reminders as a .ics file; iOS Calendar fires them itself, even with Bloom closed. */
  const exportCalendar = () => {
    const at = new Date()
    const events = calendarEvents(alarms, habits, settings.tone, at)
    if (events.length === 0) {
      setCalendarNote('nothing to add yet. turn on an alarm or a habit reminder first.')
      return
    }
    downloadText(toIcs(events, at), 'bloom-alarms.ics', 'text/calendar')
    setCalendarNote(
      `saved ${events.length} ${events.length === 1 ? 'alert' : 'alerts'}. open the file and choose “Add to Calendar”. changes you make later in bloom need a new export.`,
    )
  }

  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time))
  /** The linked habit's name, unless the label already says it. */
  const habitName = (a: Alarm) => {
    const name = allHabits.find((h) => h.id === a.habitId)?.name
    return name && name !== a.label ? name : undefined
  }

  return (
    <PaperCard labelledBy="alarms-title" ribbon="#E4D4FF" tabs={4}>
      <LabelPill className="!px-3.5 !text-sm">alarms</LabelPill>
      <div className="mb-1.5 mt-1.5 flex flex-wrap items-center justify-between gap-2 pr-14">
        <h2 id="alarms-title" className="text-[26px] font-normal leading-[1.1]">
          ring me ⏰
        </h2>
        <button
          type="button"
          onClick={() => setDialog({ alarm: null, form: emptyAlarmForm(settings, now) })}
          className="min-h-[44px] rounded-full border-[3px] border-white bg-pink-deep px-4 text-sm font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
        >
          + new alarm
        </button>
      </div>

      {sorted.length === 0 ? (
        <p className="py-2 text-base font-bold text-wine">no alarms yet. an alarm rings at the exact time you pick ♡</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {sorted.map((a, i) => (
            <li key={a.id} className="flex items-center gap-3 border-b-2 border-dotted border-[#DCE7FF] py-1.5">
              <Chip tone={chipTone(i)} className="min-w-[70px] flex-none text-center !text-[13px]">
                {formatTime(a.time)}
              </Chip>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base font-extrabold">
                  {a.label}
                  {habitName(a) && <span className="font-semibold text-bluetext"> · {habitName(a)}</span>}
                </span>
                <span className="text-sm font-semibold text-bluetext">{status(a, now)}</span>
              </span>
              <button
                type="button"
                aria-label={`Edit ${a.label}`}
                onClick={() => setDialog({ alarm: a, form: alarmToForm(a, now) })}
                className="flex-none rounded-full border-2 border-sky-line bg-white px-3 text-sm font-extrabold"
              >
                edit
              </button>
              <Switch on={a.enabled} label={`${a.label} alarm`} onChange={(on) => setAlarmEnabled(a.id, on)} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-col gap-2 rounded-[20px] border-2 border-dotted border-sky-line p-3">
        <p className="m-0 text-sm font-semibold text-bluetext">
          in a browser or on iPhone, bloom can only ring while it’s open. for alerts that work with bloom closed, add
          them to your Calendar; for bloom’s own sounds, use alarm mode overnight.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAlarmMode(true)} className={SECONDARY}>
            alarm mode ☾
          </button>
          <button type="button" onClick={exportCalendar} className={SECONDARY}>
            add to Calendar
          </button>
        </div>
        {calendarNote && (
          <p role="status" className="m-0 text-sm font-bold text-wine">
            {calendarNote}
          </p>
        )}
      </div>

      {alarmMode && <AlarmMode onClose={() => setAlarmMode(false)} />}

      {dialog && (
        <AlarmModal
          initial={dialog.form}
          habits={habits}
          defaultSound={settings.alarmSound}
          volume={settings.alarmVolume}
          now={now}
          editing={!!dialog.alarm}
          onClose={() => setDialog(null)}
          onSave={(form) => {
            if (dialog.alarm) updateAlarm(applyAlarmForm(dialog.alarm, form, allHabits))
            else addAlarm(buildAlarm(form, allHabits, alarms.map((a) => a.id), new Date()))
            setDialog(null)
          }}
          onDelete={
            dialog.alarm
              ? () => {
                  deleteAlarm(dialog.alarm!.id)
                  setDialog(null)
                }
              : undefined
          }
        />
      )}
    </PaperCard>
  )
}
