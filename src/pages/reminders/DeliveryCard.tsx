import { useState } from 'react'
import { Switch } from '../../components/Switch'
import { isDesktopApp } from '../../lib/platform'
import type { Settings } from '../../lib/types'

const TIME = 'min-h-[44px] rounded-full border-[2.5px] border-sky-line bg-white px-3 text-[15px] font-bold text-ink'

// The desktop app shows Windows toasts and needs no browser permission.
const supported = () => isDesktopApp() || typeof Notification !== 'undefined'

/** Quiet hours, the master pause switch and where reminders are sent. */
export function DeliveryCard({
  settings,
  onChange,
}: {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}) {
  const [note, setNote] = useState('')

  const toggleNotifications = async (on: boolean) => {
    setNote('')
    if (!on) return onChange({ notifications: false })
    if (isDesktopApp()) return onChange({ notifications: true })
    if (!supported()) return setNote('this browser can’t show notifications.')
    const permission = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission
    if (permission === 'granted') return onChange({ notifications: true })
    setNote('notifications are blocked. allow them in your browser’s site settings, then try again.')
  }

  return (
    <section aria-labelledby="delivery-title" className="flex flex-col gap-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-5 py-[18px]">
      <h2 id="delivery-title" className="text-2xl font-normal leading-none">
        quiet hours
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="quiet-start" className="text-sm font-extrabold">
          from
        </label>
        <input
          id="quiet-start"
          type="time"
          value={settings.quietStart}
          onChange={(e) => e.target.value && onChange({ quietStart: e.target.value })}
          className={TIME}
        />
        <label htmlFor="quiet-end" className="text-sm font-extrabold">
          to
        </label>
        <input
          id="quiet-end"
          type="time"
          value={settings.quietEnd}
          onChange={(e) => e.target.value && onChange({ quietEnd: e.target.value })}
          className={TIME}
        />
      </div>
      <p className="text-sm font-semibold text-bluetext">no pings while you sleep, cutie ☾ (alarms you set still ring)</p>

      <h2 className="mt-1.5 text-2xl font-normal leading-none">send to</h2>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px] font-extrabold">all reminders</span>
        <Switch on={settings.remindersEnabled} label="All reminders" onChange={(remindersEnabled) => onChange({ remindersEnabled })} />
      </div>
      <label className="flex min-h-[44px] items-center gap-2.5 text-[15px] font-extrabold">
        <input
          type="checkbox"
          checked={settings.notifications}
          disabled={!supported()}
          onChange={(e) => void toggleNotifications(e.target.checked)}
          className="h-[22px] w-[22px] accent-pink-deep"
        />
        {isDesktopApp() ? 'desktop notifications' : 'browser notifications'}
      </label>
      {note && (
        <p role="status" className="text-sm font-bold text-wine">
          {note}
        </p>
      )}
      <p className="text-sm font-semibold text-bluetext">
        {isDesktopApp()
          ? 'everything stays on this device. bloom keeps running in the tray if you turn that on in your profile.'
          : 'everything stays on this device. reminders show while bloom is open.'}
      </p>
    </section>
  )
}
