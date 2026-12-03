/** On/off switch. A 44px-tall hit area around the 54x30 track; `aria-pressed` carries the state. */
export function Switch({
  on,
  onChange,
  label,
  disabled = false,
}: {
  on: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex min-h-[44px] min-w-[54px] flex-none items-center disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        aria-hidden="true"
        className={`relative block h-[30px] w-[54px] rounded-full border-[2.5px] transition-colors duration-200 ${
          on ? 'border-streak-2 bg-streak-2' : 'border-[#C9D3EE] bg-[#C9D3EE]'
        }`}
      >
        {/* The knob slides: 24px is the track's inner width (49) minus padding (4) minus the knob (21). */}
        <span
          className={`absolute left-0.5 top-0.5 h-[21px] w-[21px] rounded-full bg-white transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            on ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  )
}
