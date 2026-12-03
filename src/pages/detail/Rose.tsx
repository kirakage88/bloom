import { INK, LEAF, Sparkles, Stem, type FlowerProps } from './flowerParts'

const G = { fill: LEAF, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const }
const P = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const }
const WASH = '#FFFFFF'

const Thorns = ({ y }: { y: number }) => (
  <path d={`M60 ${y} l-6 -3 l5 -3z M60 ${y - 8} l6 -3 l-5 -3z`} fill={INK} stroke="none" />
)

export function Rose({ stage, color }: FlowerProps) {
  if (stage === 'sprout') {
    return (
      <>
        <Stem top={100} />
        <g {...G}>
          <path d="M60 112 C48 114 38 106 34 94 C46 94 56 100 60 112z" />
          <path d="M60 108 C72 110 82 102 86 90 C74 90 64 96 60 108z" />
          <path d="M60 100 C53 94 53 84 60 76 C67 84 67 94 60 100z" />
        </g>
        <Thorns y={120} />
      </>
    )
  }
  if (stage === 'bud') {
    return (
      <>
        <Stem top={78} />
        <g {...G}>
          <path d="M60 112 C44 116 30 106 26 92 C42 92 56 98 60 112z" />
          <path d="M60 106 C76 110 90 100 94 86 C78 86 64 92 60 106z" />
        </g>
        <Thorns y={120} />
        <g {...G}>
          <path d="M44 70 C36 68 32 62 32 54 C40 56 46 62 52 70z" />
          <path d="M76 70 C84 68 88 62 88 54 C80 56 74 62 68 70z" />
        </g>
        <path d="M44 48 C42 38 52 26 60 18 C68 26 78 38 76 48 C76 62 68 72 60 72 C52 72 44 62 44 48z" fill={color} {...P} />
        <path d="M44 48 C46 64 54 72 60 72 C55 62 55 46 58 30 C50 30 43 38 44 48z" fill={color} {...P} />
        <path d="M76 48 C74 64 66 72 60 72 C65 62 65 46 62 30 C70 30 77 38 76 48z" fill={WASH} fillOpacity=".22" {...P} />
        <path d="M56 26 C58 22 62 22 64 26" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <path d="M46 68 C48 80 72 80 74 68 C68 70 64 74 60 80 C56 74 52 70 46 68z" {...G} />
      </>
    )
  }
  return (
    <>
      <Stem top={82} />
      <g {...G}>
        <path d="M60 114 C44 118 28 108 22 92 C40 92 56 100 60 114z" />
        <path d="M60 108 C76 112 94 102 98 86 C80 86 64 94 60 108z" />
      </g>
      <Thorns y={122} />
      <g {...G}>
        <path d="M42 74 C34 74 28 68 26 60 C34 60 42 64 48 72z" />
        <path d="M78 74 C86 74 92 68 94 60 C86 60 78 64 72 72z" />
      </g>
      <path d="M28 36 C24 52 32 70 52 78 C46 64 46 50 50 36 C42 28 32 28 28 36z" fill={color} {...P} />
      <path d="M92 36 C96 52 88 70 68 78 C74 64 74 50 70 36 C78 28 88 28 92 36z" fill={color} {...P} />
      <path d="M36 44 C36 64 46 78 60 80 C74 78 84 64 84 44 C84 32 74 26 60 26 C46 26 36 32 36 44z" fill={color} {...P} />
      <path d="M42 36 C46 28 74 28 78 36 C72 41 48 41 42 36z" fill="#C93A72" fillOpacity=".4" />
      <path d="M36 44 C36 64 46 78 60 80 C54 68 52 54 56 42 C48 38 40 38 36 44z" fill={color} {...P} />
      <path d="M84 44 C84 64 74 78 60 80 C66 68 68 54 64 42 C72 38 80 38 84 44z" fill={WASH} fillOpacity=".2" {...P} />
      <path d="M52 44 C52 62 55 74 60 80 C65 74 68 62 68 44 C64 38 56 38 52 44z" fill={color} {...P} />
      <path d="M52 44 C52 62 55 74 60 80 C65 74 68 62 68 44 C64 38 56 38 52 44z" fill={WASH} fillOpacity=".18" />
      <path d="M50 32 C50 24 70 24 70 32 C70 40 56 42 54 34 C53 29 62 28 64 33" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <Sparkles />
    </>
  )
}
