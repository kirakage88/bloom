import type { FlowerStage } from '../../lib/detail'

export const INK = '#2B3A6B'
export const LEAF = '#8FD1A6'

export interface FlowerProps {
  stage: FlowerStage
  color: string
}

/** Stem drawn twice (navy, then green on top) so it gets the same outline as everything else. */
export function Stem({ top }: { top: number }) {
  const d = `M60 124 L60 ${top}`
  return (
    <>
      <path d={d} stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d={d} stroke={LEAF} strokeWidth="3.5" strokeLinecap="round" />
    </>
  )
}

export function Sparkles() {
  return (
    <>
      <path d="M100 22 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="#FFE08A" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M16 46 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2z" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )
}
