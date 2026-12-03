import type { ReactNode } from 'react'

/** The big title pill at the top of an app page: a pink icon tile plus an uppercase h1. */
export function PageTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 md:gap-3.5 md:self-center md:rounded-full md:border-[2.5px] md:border-ink md:bg-white md:py-2 md:pl-3 md:pr-[34px] md:shadow-[4px_4px_0_#CFE0FF]">
      <span
        aria-hidden="true"
        className="relative hidden h-10 w-[50px] items-center justify-center rounded-[10px] border-[2.5px] border-ink bg-pink md:flex"
      >
        {icon}
      </span>
      <h1 className="font-body text-[28px] font-extrabold leading-tight tracking-normal md:text-[22px] md:tracking-[1.5px]">{children}</h1>
    </div>
  )
}
