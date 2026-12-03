import type { ReactNode } from 'react'

const ON = 'bg-pink text-[#5C1838] shadow-[0_0_0_2px_#E38AB0]'
const OFF = {
  white: 'bg-white text-ink shadow-[0_0_0_2px_#A9BFEF]',
  sky: 'bg-sky text-[#1F336B] shadow-[0_0_0_2px_#8FA8E8]',
}

/** Toggle chip for filters. `aria-pressed` carries the state; 44px tall for touch. */
export function FilterChip({
  pressed,
  onClick,
  tone = 'white',
  children,
}: {
  pressed: boolean
  onClick: () => void
  /** Look of the unpressed chip: white on the dotted panel, sky on white cards. */
  tone?: 'white' | 'sky'
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-[44px] rounded-full border-2 border-white px-4 text-sm font-extrabold ${
        pressed ? ON : OFF[tone]
      }`}
    >
      {children}
    </button>
  )
}
