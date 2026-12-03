import { useState } from 'react'
import { dismissInstallHint, shouldShowInstallHint } from '../lib/platform'

/** One-time tip on iPhone and iPad Safari: add Bloom to the Home Screen so it opens like an app. */
export function InstallHint() {
  const [show, setShow] = useState(shouldShowInstallHint)
  if (!show) return null
  return (
    <aside
      aria-label="Install tip"
      className="flex items-start gap-3 rounded-[20px] border-2 border-sky-line bg-white p-4 text-ink md:rounded-[28px]"
    >
      <p className="m-0 flex-1 text-sm font-bold leading-snug">
        <span className="font-extrabold text-pink-deep">add bloom to your Home Screen ♡</span>
        <br />
        Tap the Share button in Safari, then “Add to Home Screen”. Bloom opens full screen like an app.
      </p>
      <button
        type="button"
        onClick={() => {
          dismissInstallHint()
          setShow(false)
        }}
        className="flex-none rounded-full border-2 border-pink bg-pink-cream px-3 text-sm font-extrabold"
      >
        got it
      </button>
    </aside>
  )
}
