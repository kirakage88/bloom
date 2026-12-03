import { SNOOZE_CHOICES } from '../../lib/alarms'
import { isDesktopApp } from '../../lib/platform'
import { soundEngine } from '../../lib/sounds'
import { ALARM_SOUNDS, type Settings } from '../../lib/types'
import { Switch } from '../../components/Switch'

const CARD = 'flex flex-col gap-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-[22px] py-5'
const SELECT = 'min-h-[44px] rounded-full border-[2.5px] border-sky-line bg-white px-3 text-[15px] font-bold text-ink'

/** The default alarm sound with a preview, the volume, and the default snooze for new alarms. */
export function AlarmSoundCard({ settings, onChange }: { settings: Settings; onChange: (p: Partial<Settings>) => void }) {
  const percent = Math.round(settings.alarmVolume * 100)
  return (
    <section aria-labelledby="sound-title" className={CARD}>
      <h2 id="sound-title" className="text-[26px] font-normal leading-none">
        alarm sound
      </h2>
      <div role="radiogroup" aria-label="Alarm sound" className="flex flex-wrap gap-1.5">
        {ALARM_SOUNDS.map((s) => {
          const on = settings.alarmSound === s
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange({ alarmSound: s })}
              className={`min-h-[44px] rounded-full border-2 border-white px-4 text-sm font-extrabold ${
                on ? 'bg-pink text-[#5C1838] shadow-[0_0_0_2px_#E38AB0]' : 'bg-white text-ink shadow-[0_0_0_2px_#A9BFEF]'
              }`}
            >
              {s}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => soundEngine.preview(settings.alarmSound, settings.alarmVolume)}
          className="min-h-[44px] rounded-full border-2 border-dashed border-pink bg-white px-4 text-sm font-extrabold"
        >
          ▶ preview
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="alarm-volume" className="text-[15px] font-extrabold">
          volume
        </label>
        <input
          id="alarm-volume"
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          onChange={(e) => onChange({ alarmVolume: Number(e.target.value) / 100 })}
          aria-valuetext={`${percent} percent`}
          className="h-11 min-w-[160px] flex-1 accent-pink-deep"
        />
        <span aria-hidden="true" className="w-12 text-right font-pixel text-sm text-wine">
          {percent}%
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="default-snooze" className="text-[15px] font-extrabold">
          default snooze
        </label>
        <select
          id="default-snooze"
          value={settings.snoozeMinutes}
          onChange={(e) => onChange({ snoozeMinutes: Number(e.target.value) })}
          className={SELECT}
        >
          {[...new Set([...SNOOZE_CHOICES, settings.snoozeMinutes])]
            .sort((a, b) => a - b)
            .map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
        </select>
        <span className="text-sm font-semibold text-bluetext">for new alarms</span>
      </div>
    </section>
  )
}

/** Start at login and the tray: real in the desktop app, switched off with a note in the browser. */
export function DesktopCard({ settings, onChange }: { settings: Settings; onChange: (p: Partial<Settings>) => void }) {
  const desktop = isDesktopApp()
  return (
    <section aria-labelledby="desktop-title" className={CARD}>
      <h2 id="desktop-title" className="text-[26px] font-normal leading-none">
        on this computer
      </h2>
      <div className="flex items-center justify-between gap-2.5">
        <span className="text-[15px] font-extrabold">start at login</span>
        <Switch
          on={settings.startAtLogin}
          disabled={!desktop}
          label="Start at login"
          onChange={(startAtLogin) => onChange({ startAtLogin })}
        />
      </div>
      <div className="flex items-center justify-between gap-2.5">
        <span className="text-[15px] font-extrabold">keep running in the tray when closed</span>
        <Switch
          on={settings.closeToTray}
          disabled={!desktop}
          label="Keep running in the tray when closed"
          onChange={(closeToTray) => onChange({ closeToTray })}
        />
      </div>
      {!desktop && (
        <p className="text-sm font-semibold text-bluetext">
          these need the Windows app. in the browser, alarms only ring while bloom is open.
        </p>
      )}
    </section>
  )
}
