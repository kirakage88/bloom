import { INK, LEAF, Sparkles, Stem, type FlowerProps } from './flowerParts'

const G = { fill: LEAF, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const }

/** Long, slim blade leaves hugging the stem, like a tulip's. */
function Blades({ size }: { size: number }) {
  const h = 46 * size
  return (
    <g {...G}>
      <path d={`M60 120 C44 116 34 ${116 - h * 0.6} 38 ${118 - h} C52 ${110 - h * 0.5} 58 108 60 120z`} />
      <path d={`M60 122 C76 118 88 ${118 - h * 0.5} 84 ${120 - h * 0.9} C70 ${112 - h * 0.4} 62 110 60 122z`} />
    </g>
  )
}

export function Tulip({ stage, color }: FlowerProps) {
  if (stage === 'sprout') {
    return (
      <>
        <Stem top={106} />
        <g {...G}>
          <path d="M60 122 C50 120 42 110 40 98 C50 102 58 110 60 122z" />
          <path d="M60 122 C70 120 78 110 80 98 C70 102 62 110 60 122z" />
          <path d="M60 110 C54 104 54 96 60 90 C66 96 66 104 60 110z" />
        </g>
      </>
    )
  }
  if (stage === 'bud') {
    return (
      <>
        <Stem top={70} />
        <Blades size={0.8} />
        <path d="M44 56 C44 40 52 30 60 24 C68 30 76 40 76 56 C76 70 68 76 60 76 C52 76 44 70 44 56z" fill={color} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M60 28 C52 40 52 62 60 76 C68 62 68 40 60 28z" fill="#FFFFFF" fillOpacity=".4" />
        <path d="M60 28 L60 76" stroke={INK} strokeWidth="1.5" opacity=".4" />
        <path d="M46 70 C50 80 70 80 74 70 C68 70 64 72 60 78 C56 72 52 70 46 70z" {...G} />
      </>
    )
  }
  return (
    <>
      <Stem top={74} />
      <Blades size={1.15} />
      {/* back petals, then the front one with the pointed tips */}
      <path d="M38 34 C34 52 40 70 60 78 C54 62 54 46 56 30 C48 22 40 26 38 34z" fill={color} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M82 34 C86 52 80 70 60 78 C66 62 66 46 64 30 C72 22 80 26 82 34z" fill={color} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M82 34 C86 52 80 70 60 78 C66 62 66 46 64 30 C72 22 80 26 82 34z" fill="#FFFFFF" fillOpacity=".2" />
      <path d="M44 38 C42 58 50 74 60 80 C70 74 78 58 76 38 L68 22 L60 34 L52 22z" fill={color} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M60 34 C54 48 54 66 60 80 C66 66 66 48 60 34z" fill="#FFFFFF" fillOpacity=".4" />
      <path d="M44 74 C48 84 72 84 76 74 C70 74 64 76 60 82 C56 76 50 74 44 74z" {...G} />
      <Sparkles />
    </>
  )
}
