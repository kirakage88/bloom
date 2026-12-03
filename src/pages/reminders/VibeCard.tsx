import { reminderMessage } from '../../lib/reminders'
import type { ReminderTone } from '../../lib/types'

const TONES: ReminderTone[] = ['bestie', 'calm', 'hype', 'boyfriend']

/** Tone picker (a radio group) with two sample bubbles that follow the choice. */
export function VibeCard({ tone, onChange }: { tone: ReminderTone; onChange: (t: ReminderTone) => void }) {
  return (
    <section aria-labelledby="vibe-title" className="rounded-[34px] bg-blush p-2.5 shadow-[0_0_0_3px_#F4A6C6]">
      <div className="flex flex-col gap-3 rounded-[26px] border-[3px] border-pink bg-pink-cream p-[18px] text-plum">
        <h2 id="vibe-title" className="text-[26px] font-normal leading-none text-pink-deep">
          reminder vibe
        </h2>
        <div role="radiogroup" aria-label="Reminder tone" className="flex flex-wrap gap-1.5">
          {TONES.map((t) => {
            const on = t === tone
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange(t)}
                className={`min-h-[44px] rounded-full border-[3px] px-4 text-sm font-extrabold ${
                  on ? 'border-pink-deep bg-pink-deep text-white' : 'border-pink bg-white text-plum'
                }`}
              >
                {t}
              </button>
            )
          })}
        </div>
        <div
          aria-live="polite"
          className="flex flex-col gap-2 rounded-[20px] border-2 border-dotted border-pink bg-white p-3"
        >
          <span className="self-start rounded-[16px_16px_16px_4px] bg-[#FFE0EC] px-3 py-1.5 text-sm font-extrabold">
            {reminderMessage(tone, 'water')}
          </span>
          <span className="self-start rounded-[16px_16px_16px_4px] bg-[#DCE7FF] px-3 py-1.5 text-sm font-extrabold text-[#1F336B]">
            {reminderMessage(tone, 'skincare')}
          </span>
        </div>
      </div>
    </section>
  )
}
