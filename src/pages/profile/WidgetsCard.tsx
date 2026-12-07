import { Switch } from '../../components/Switch'
import { isDesktopApp } from '../../lib/platform'
import type { Settings } from '../../lib/types'
import { WIDGETS } from '../../lib/widgets'

/** The widget picker: add any of Bloom's widgets to the Windows desktop. */
export function WidgetsCard({ settings, onChange }: { settings: Settings; onChange: (p: Partial<Settings>) => void }) {
  const desktop = isDesktopApp()
  return (
    <section aria-labelledby="widgets-title" className="flex flex-col gap-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-[22px] py-5">
      <h2 id="widgets-title" className="text-[26px] font-normal leading-none">
        desktop widgets
      </h2>
      {WIDGETS.map((w) => (
        <div key={w.kind} className="flex items-center justify-between gap-2.5">
          <span>
            <span className="block text-[15px] font-extrabold">{w.name}</span>
            <span className="block text-sm font-semibold text-bluetext">{w.about}</span>
          </span>
          <Switch
            on={settings.widgets.includes(w.kind)}
            disabled={!desktop}
            label={`${w.name} widget`}
            onChange={(on) =>
              onChange({ widgets: on ? [...settings.widgets, w.kind] : settings.widgets.filter((k) => k !== w.kind) })
            }
          />
        </div>
      ))}
      <div className="flex items-center justify-between gap-2.5 border-t-2 border-sky-line pt-3">
        <span className="text-[15px] font-extrabold">lock widgets in place</span>
        <Switch
          on={settings.widgetLocked}
          disabled={!desktop}
          label="Lock widgets in place"
          onChange={(widgetLocked) => onChange({ widgetLocked })}
        />
      </div>
      {!desktop && <p className="text-sm font-semibold text-bluetext">widgets need the Windows app.</p>}
    </section>
  )
}
