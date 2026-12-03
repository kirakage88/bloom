import { LabelPill, PaperCard } from '../../components/PaperCard'
import { Switch } from '../../components/Switch'
import { THEMES } from '../../lib/profile'
import type { Settings } from '../../lib/types'

const TOGGLES: { key: 'confetti' | 'sounds' | 'autoStreakFreeze'; label: string }[] = [
  { key: 'confetti', label: 'confetti on check-off' },
  { key: 'sounds', label: 'cute sound effects' },
  { key: 'autoStreakFreeze', label: 'auto-use streak freeze' },
]

/** Theme picker and the three feel-good switches. */
export function LookCard({ settings, onChange }: { settings: Settings; onChange: (p: Partial<Settings>) => void }) {
  return (
    <PaperCard labelledBy="look-title" ribbon="#F4A6C6" tabs={4} className="flex flex-col gap-3.5">
      <div>
        <LabelPill className="!px-3.5 !text-sm">look</LabelPill>
        <h2 id="look-title" className="mt-1.5 text-[26px] font-normal">
          make it yours
        </h2>
      </div>
      <div role="radiogroup" aria-label="Theme" className="flex flex-wrap gap-3">
        {THEMES.map((t) => {
          const on = settings.theme === t.key
          return (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange({ theme: t.key })}
              className={`flex flex-[1_1_140px] flex-col items-start gap-2 rounded-[22px] border-[3px] bg-white p-3 text-ink ${
                on ? 'border-pink-deep' : 'border-[#DCE7FF]'
              }`}
            >
              <span aria-hidden="true" className="flex gap-1">
                {t.swatches.map((c) => (
                  <span key={c} style={{ background: c }} className="h-[30px] w-[30px] rounded-full border-2 border-ink" />
                ))}
              </span>
              <span className="text-[15px] font-extrabold">{t.label}</span>
            </button>
          )
        })}
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {TOGGLES.map((t) => (
          <li key={t.key} className="flex items-center justify-between gap-2.5">
            <span className="text-[15px] font-extrabold">
              {t.label}
              {t.key === 'autoStreakFreeze' && (
                <span className="block text-sm font-semibold text-bluetext">
                  covers one missed day of a running streak. you start with 2 and earn 1 for each perfect week (max 3).
                </span>
              )}
            </span>
            <Switch on={settings[t.key]} label={t.label} onChange={(on) => onChange({ [t.key]: on })} />
          </li>
        ))}
      </ul>
    </PaperCard>
  )
}
