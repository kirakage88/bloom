import { LAND } from './land'

const INK = '#2B3A6B'

const tuft = (x: number, y: number) => `M${x - 7} ${y} q2 -9 5 -2 q2 -12 4 0 q3 -8 5 2`

/** A round floating hill: a grassy dome over a slice of soil. Purely decorative. */
export function Island() {
  const { cx, cy, rx, ry, hill } = LAND
  const left = cx - rx
  const right = cx + rx
  // The far edge bulges up into the hill; the near edge is the front half of the circle.
  const back = `C${left} ${cy - ry - hill * 0.4} ${cx - rx * 0.45} ${cy - ry - hill} ${cx} ${cy - ry - hill} C${cx + rx * 0.45} ${cy - ry - hill} ${right} ${cy - ry - hill * 0.4} ${right} ${cy}`
  const grass = `M${left} ${cy} ${back} A${rx} ${ry} 0 0 1 ${left} ${cy} Z`

  return (
    <svg viewBox={`0 0 ${LAND.width} ${LAND.height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <ellipse cx={cx} cy="290" rx="110" ry="8" fill={INK} opacity=".12" />
      <path d={`M${left} ${cy} C${left + 14} ${cy + 74} ${cx - 90} 282 ${cx} 282 C${cx + 90} 282 ${right - 14} ${cy + 74} ${right} ${cy} A${rx} ${ry} 0 0 1 ${left} ${cy} Z`} fill="#D9A07C" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${left + 30} ${cy + 70} Q${cx} ${cy + 122} ${right - 30} ${cy + 70}`} fill="none" stroke="#B97C5B" strokeWidth="5" strokeLinecap="round" />
      <g fill="#F3C9A8">
        <circle cx="118" cy="252" r="5" />
        <circle cx="262" cy="262" r="7" />
        <circle cx="208" cy="268" r="4" />
      </g>
      <path d={grass} fill="#B5E3C2" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx={cx - 20} cy={cy - 42} rx="112" ry="40" fill="#CDEFD6" />
      <g fill="none" stroke="#6FB58A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={tuft(52, 178)} />
        <path d={tuft(118, 112)} />
        <path d={tuft(300, 118)} />
        <path d={tuft(348, 188)} />
        <path d={tuft(150, 232)} />
        <path d={tuft(258, 236)} />
      </g>
    </svg>
  )
}
