import type { ReactNode } from 'react'

/** White card with a bookmark ribbon, a small label pill and a row of tabs along the bottom. */
export function PaperCard({
  children,
  ribbon = '#F4A6C6',
  tabs = 3,
  className = '',
  id,
  labelledBy,
  as: Tag = 'section',
}: {
  children: ReactNode
  /** Ribbon color, or null for no ribbon. */
  ribbon?: string | null
  tabs?: number
  className?: string
  id?: string
  labelledBy?: string
  /** `article` for repeated items such as habit cards, so they don't all become page regions. */
  as?: 'section' | 'article'
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      className={`relative overflow-hidden rounded-[20px] border-2 border-sky-line bg-white px-4 pb-4 pt-4 md:rounded-[28px] md:border-[2.5px] md:px-[22px] md:pb-[38px] md:pt-5 ${className}`}
    >
      {ribbon && (
        <svg width="30" height="44" viewBox="0 0 34 50" className="absolute right-[22px] -top-[3px] hidden md:block" aria-hidden="true">
          <path d="M2 0h30v48L17 37 2 48z" fill={ribbon} stroke="#2B3A6B" strokeWidth="2" />
        </svg>
      )}
      {children}
      <div aria-hidden="true" className="absolute inset-x-[22px] bottom-0 hidden gap-2 md:flex">
        {Array.from({ length: tabs }, (_, i) => (
          <span key={i} className="h-3 flex-1 rounded-t-xl bg-[#DCE7FF]" />
        ))}
      </div>
    </Tag>
  )
}

/** The small outlined pill above a card title. */
export function LabelPill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-block rounded-full border-2 border-ink px-3 text-[13px] md:border-[2.5px] md:px-4 md:text-[15px] font-extrabold ${className}`}>
      {children}
    </span>
  )
}
