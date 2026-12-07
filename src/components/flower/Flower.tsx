import { flowerFor, type FlowerStage } from '../../lib/detail'
import type { FlowerKind } from '../../lib/types'
import { INK, LEAF, Sparkles, Stem, type FlowerProps } from './flowerParts'
import { Rose } from './Rose'
import { Tulip } from './Tulip'

function Leaves({ y, size }: { y: number; size: number }) {
  const w = 20 * size
  const h = 12 * size
  return (
    <g fill={LEAF} stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <path d={`M60 ${y} C${60 - w} ${y} ${60 - w - 4} ${y - h} ${60 - w + 2} ${y - h - 4} C${60 - 6} ${y - h} 60 ${y - 6} 60 ${y}z`} />
      <path d={`M60 ${y + 8} C${60 + w} ${y + 8} ${60 + w + 4} ${y + 8 - h} ${60 + w - 2} ${y + 4 - h} C${60 + 6} ${y + 8 - h} 60 ${y + 2} 60 ${y + 8}z`} />
    </g>
  )
}

function Bud({ color }: { color: string }) {
  return (
    <g>
      <ellipse cx="60" cy="60" rx="14" ry="19" fill={color} stroke={INK} strokeWidth="2.5" />
      <path d="M60 42 C54 52 54 68 60 78 C66 68 66 52 60 42z" fill="#FFFFFF" fillOpacity=".45" />
      <path d="M44 74 C48 84 72 84 76 74 C70 72 64 68 60 78 C56 68 50 72 44 74z" fill={LEAF} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  )
}

/** A butter center would vanish on butter petals, so those get a pink one. */
const centerFor = (petal: string) => (petal.toLowerCase() === '#ffe6a8' ? '#F28DB4' : '#FFE08A')

function Bloom({ color }: { color: string }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="60" cy="30" rx="11" ry="17" fill={color} stroke={INK} strokeWidth="2.5" transform={`rotate(${a} 60 50)`} />
      ))}
      <circle cx="60" cy="50" r="13" fill={centerFor(color)} stroke={INK} strokeWidth="2.5" />
      <circle cx="55.5" cy="48" r="1.8" fill={INK} />
      <circle cx="64.5" cy="48" r="1.8" fill={INK} />
      <path d="M55.5 53 Q60 57 64.5 53" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Sparkles />
    </g>
  )
}

function Smile({ stage, color }: FlowerProps) {
  if (stage === 'sprout') {
    return (
      <>
        <Stem top={104} />
        <Leaves y={108} size={0.9} />
      </>
    )
  }
  if (stage === 'bud') {
    return (
      <>
        <Stem top={78} />
        <Leaves y={106} size={1.1} />
        <Bud color={color} />
      </>
    )
  }
  return (
    <>
      <Stem top={64} />
      <Leaves y={108} size={1.3} />
      <Bloom color={color} />
    </>
  )
}

const KINDS = { smile: Smile, tulip: Tulip, rose: Rose }

/** The drawing alone, at any size. The picker uses it small. */
export function FlowerDrawing({
  kind,
  stage,
  color,
  width = 170,
  ground = true,
}: {
  kind: FlowerKind
  stage: FlowerStage
  color: string
  width?: number
  /** The pink patch under the stem; off when the flower is planted on other ground. */
  ground?: boolean
}) {
  const Kind = KINDS[kind] ?? Smile
  return (
    <svg viewBox="0 0 120 140" width={width} height={(width * 140) / 120} aria-hidden="true" fill="none" strokeLinecap="round">
      {ground && <ellipse cx="60" cy="128" rx="36" ry="9" fill="#FBD3E3" stroke={INK} strokeWidth="2.5" />}
      <Kind stage={stage} color={color} />
    </svg>
  )
}

/**
 * The habit's flower: just the picture, sitting on the page background with no card and no text.
 * It grows from a sprout to a bud to a full bloom with the best streak, and the petals take the
 * habit's color. Screen readers get the stage and what is left to the next one.
 */
export function FlowerStageView({ best, color, kind = 'smile' }: { best: number; color: string; kind?: FlowerKind }) {
  const flower = flowerFor(best)
  const hint = flower.next
    ? `, ${flower.next.daysLeft} more ${flower.next.daysLeft === 1 ? 'day' : 'days'} to grow into a ${flower.next.name}`
    : ', fully bloomed'
  return (
    <section aria-label="Habit flower" className="flex justify-center">
      {/* Grows out of the ground on arrival, then the inner layer sways a hair (see .flower-* in index.css). */}
      <div role="img" aria-label={`A ${flower.name} flower${hint}`} className="flower-grow">
        <div className="flower-sway">
          <FlowerDrawing kind={kind} stage={flower.stage} color={color} />
        </div>
      </div>
    </section>
  )
}
