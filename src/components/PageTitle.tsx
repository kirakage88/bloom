import type { ReactNode } from 'react'

/** The big title pill at the top of an app page: a pink icon tile plus an uppercase h1. */
export function PageTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3.5 self-center rounded-full border-[2.5px] border-ink bg-white py-2 pl-3 pr-[34px] shadow-[4px_4px_0_#CFE0FF]">
      <span
        aria-hidden="true"
        className="relative flex h-10 w-[50px] items-center justify-center rounded-[10px] border-[2.5px] border-ink bg-pink"
      >
        {icon}
      </span>
      <h1 className="font-body text-[22px] font-extrabold tracking-[1.5px]">{children}</h1>
    </div>
  )
}
