import type { ReactNode } from 'react'
import { bringToFront } from '../lib/desktop'

/** The card every widget sits in. Its title bar is the drag handle while widgets are unlocked. */
export function WidgetFrame({ title, locked, children }: { title: string; locked: boolean; children: ReactNode }) {
  const drag = locked ? {} : { 'data-tauri-drag-region': true }
  return (
    <main className="h-screen w-screen overflow-hidden p-1">
      <div className="flex h-full flex-col overflow-hidden rounded-[26px] border-[2.5px] border-ink bg-white">
        <header {...drag} className={`flex flex-none items-center justify-between gap-2 border-b-2 border-sky-line bg-pink-cream pl-4 pr-1 ${locked ? '' : 'cursor-move'}`}>
          <h1 {...drag} className="min-w-0 flex-1 truncate py-2 font-display text-xl font-normal leading-none text-ink">
            {title}
          </h1>
          <button type="button" aria-label="Open Bloom" onClick={bringToFront} className="flex w-11 items-center justify-center text-xl text-pink-deep">
            ♡
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-2.5">{children}</div>
      </div>
    </main>
  )
}
