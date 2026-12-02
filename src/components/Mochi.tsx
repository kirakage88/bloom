/** Mochi, the original Bloom bunny (drawn from the Landing design). `size` is the width in px. */
export function Mochi({ size = 96, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={(size * 70) / 74}
      viewBox="0 0 74 70"
      role="img"
      aria-label="Mochi the bunny"
      className={className}
    >
      <ellipse cx="26" cy="20" rx="8" ry="19" fill="#FFFFFF" stroke="#6B1F45" strokeWidth="2.5" transform="rotate(-10 26 20)" />
      <ellipse cx="48" cy="20" rx="8" ry="19" fill="#FFFFFF" stroke="#6B1F45" strokeWidth="2.5" transform="rotate(10 48 20)" />
      <ellipse cx="37" cy="50" rx="30" ry="20" fill="#FFFFFF" stroke="#6B1F45" strokeWidth="2.5" />
      <circle cx="28" cy="47" r="2.6" fill="#6B1F45" />
      <circle cx="46" cy="47" r="2.6" fill="#6B1F45" />
      <ellipse cx="21" cy="54" rx="5" ry="3" fill="#F7BCD3" />
      <ellipse cx="53" cy="54" rx="5" ry="3" fill="#F7BCD3" />
      <path d="M34 53q1.5 2.5 3 0q1.5 2.5 3 0" fill="none" stroke="#6B1F45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
