import type { ReactNode } from 'react'

const TONES = {
  pink: 'bg-pink text-[#5C1838] shadow-[0_0_0_1.5px_#E38AB0]',
  blue: 'bg-sky text-[#1F336B] shadow-[0_0_0_1.5px_#8FA8E8]',
}

export type ChipTone = keyof typeof TONES

/** Small rounded chip (reminder times, filters). */
export function Chip({ tone, children, className = '' }: { tone: ChipTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block rounded-full border-2 border-white px-2.5 py-px text-xs font-extrabold ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export const chipTone = (index: number): ChipTone => (index % 2 === 0 ? 'pink' : 'blue')
