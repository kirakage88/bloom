const FOLDER =
  'M1 3a2 2 0 0 1 2-2h5l2 2.5h9a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z'

const folder = (w: number, h: number, pos: string) => (
  <svg key={pos} width={w} height={h} viewBox="0 0 22 18" className={`absolute ${pos}`}>
    <path d={FOLDER} fill="#FFFFFF" stroke="#7F9BE0" strokeWidth="1" />
  </svg>
)

const diamond = (pos: string) => (
  <svg key={pos} width="26" height="26" viewBox="0 0 24 24" className={`absolute ${pos}`}>
    <path d="M12 2l10 10-10 10L2 12z" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
  </svg>
)

/** Background doodles from the designs. Decorative, hidden on small screens. */
export function Decor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
      {folder(86, 70, 'left-[2%] top-[190px]')}
      {folder(70, 58, 'left-[4%] top-[640px]')}
      {folder(86, 70, 'right-[2%] top-[300px]')}
      {folder(70, 58, 'right-[3%] top-[1020px]')}
      {diamond('left-[6%] top-[120px]')}
      {diamond('right-[5%] top-[820px]')}
      <div
        className="absolute left-0 top-[880px] h-[108px] w-9 opacity-80"
        style={{
          backgroundImage: 'conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0)',
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  )
}
