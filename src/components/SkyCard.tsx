import type { ReactNode } from 'react'

/** The checkered periwinkle card used for big numbers and banners. */
export function SkyCard({
  children,
  className = '',
  switchTone = 'pink',
  ...rest
}: {
  children: ReactNode
  className?: string
  /** Decorative toggle in the corner: pink (on) or grey (off). */
  switchTone?: 'pink' | 'grey' | 'none'
  'aria-label'?: string
}) {
  return (
    <section
      {...rest}
      className={`sky relative overflow-hidden rounded-[20px] border-[3px] border-white text-white shadow-[0_0_0_2.5px_#A9BFEF] md:rounded-[28px] ${className}`}
    >
      {switchTone !== 'none' && (
        <span
          aria-hidden="true"
          className={`absolute right-[18px] top-[18px] hidden h-[30px] w-16 md:flex items-center border-[2.5px] border-white px-1 ${
            switchTone === 'pink' ? 'justify-end bg-pink' : 'justify-start bg-[#C9D3EE]'
          } rounded-full`}
        >
          <span className="h-[18px] w-[18px] rounded-full bg-white" />
        </span>
      )}
      {children}
    </section>
  )
}

/** White puffy cloud decoration. */
export function Cloud({ width, className = '' }: { width: number; className?: string }) {
  return (
    <svg
      width={width}
      height={(width * 26) / 60}
      viewBox="0 0 60 26"
      className={`absolute ${className}`}
      aria-hidden="true"
    >
      <path d="M8 26h46a8 8 0 0 0-2-14 10 10 0 0 0-18-6 9 9 0 0 0-16 4 8 8 0 0 0-10 16z" fill="#FFFFFF" />
    </svg>
  )
}
