# Bloom — cute habit tracker (CLAUDE.md)

Habit-tracker web app with reminders and GitHub-style streak grids. Cute pink theme aimed at girls. The visual design already exists as two design canvases; this repo implements it as a real, working app.

## Source of truth for design
- Canvas 1, "Bloom — Cute Habit Tracker Design": palette, typography, mood board, components, figures, sample. (slug d61fa290-a773-474b-972b-0aebb00efa63)
- Canvas 2, "Bloom — Website Pages": the nine page designs plus a shared Header. (slug 5e436a9c-836a-4300-97ee-8a55a3b0bf3a)
- Canvas 2 wins over Canvas 1 wherever they differ. Canvas 1 is older and still shows "Wednesday".
- Put exported screenshots in `design/` and look at them before building any page. Do not guess the look from this file alone.

## Stack (defaults, change if I say so)
- Vite + React + TypeScript, React Router, Tailwind CSS with the tokens below in `tailwind.config`.
- State: Zustand. Persistence: localStorage first, with the storage layer behind one interface so a backend can replace it later.
- Reminders: Web Notifications API plus a service worker. No server push in v1.
- Dates: date-fns. Tests: Vitest + Testing Library.

## Pages (build in this order)
1. Landing: "grow cute little habits" hero, tilted pink to-do card with the mascot, "what's inside", streak-garden banner, 3 how-it-works steps, sign-up CTA.
2. Login / Signup: one card with a sign up / log in tab switch, sky card beside it with example reminder bubbles.
3. Today: greeting, current and longest streak, today's habits checklist with progress bar, reminders card, week hearts, streak garden preview.
4. Habits: search, folder filter chips, habit cards with the last 7 days, "plant a new habit" card, archived banner.
5. Add habit: form with starter ideas, color, folder, days of week, reminder time, daily goal, note, and a live preview card.
6. Habit detail: streak card, stat tiles, month calendar where tapping a day fixes a missed check-in, badge progress, habit settings.
7. Streaks: full-year garden with per-habit filter, streak ranking, badge shelf.
8. Reminders: grouped morning / afternoon / night with on/off switches, tone picker (bestie / calm / hype) that changes the message text, quiet hours, delivery channel.
9. Profile and settings: profile card, theme picker, toggles (confetti, cute sounds, auto-use streak freeze), account, log out, delete account.

The shared Header is one component, used on every app page. Phone layout uses a bottom tab bar: today, streaks, a raised "+" button, remind, me.

## Design tokens
- Pink `#F4A6C6`, deep pink `#C93A72`, blush `#FBD3E3`, card cream `#FFF4F8`, border pink `#F3B6CD`
- Ink navy `#2B3A6B`, sky blue `#9DB6EC` (used as hard offset shadow), plum text `#6B1F45`
- Streak grid ramp, light to dark: `#FBE3EC #F7BCD3 #F28DB4 #DB4F88 #9E2A5A`
- Verify these against the canvases and fix them here if they differ.
- Fonts: Cherry Bomb One (headings), Baloo 2 (body), Pixelify Sans (small pixel labels and chips). Load from Google Fonts.
- Shapes: very round corners (cards 20–44px, pills 999px), 2.5–3px navy or pink outlines, hard offset shadows with no blur (e.g. `8px 10px 0 #9DB6EC`), dotted-grid page background.
- Mascot: Mochi, an original bunny. Never replace it with a copyrighted character. If I share a reference image, use it for mood only.

## Behavior rules
- A streak counts a day only if at least one habit is done. A habit's own streak counts consecutive scheduled days.
- Streak grid: GitHub-style, 7 rows by 53 weeks, color level = share of that day's habits completed, tooltip on hover and focus.
- Check-off is instant and optimistic. Confetti and sound are opt-in toggles.
- "Today" is computed from the real clock in the user's timezone. Never hard-code a date.
- Sample data is for dev and demo only: water, skincare, journal, reading, pilates, study. Gate it behind a `?demo` flag or a seed script.
- Leave `[YOUR EMAIL]` and `[YOUR SOCIALS HERE]` placeholders alone until I fill them in.

## Quality bar
- Mobile first. Touch targets at least 44px. Visible focus rings. Contrast at least WCAG AA. `aria-pressed` on toggles. The streak grid needs a text alternative.
- Respect `prefers-reduced-motion`.
- Keep components small. Put shared UI in `src/components`, page code in `src/pages`, logic in `src/lib`.
- Write tests for streak math and reminder scheduling before the UI that uses them.

## Commands
- `npm run dev`, `npm run build`, `npm run test`, `npm run lint`
- Run build, lint and test before saying anything is done.

## Working style
- Plan first for anything touching more than 3 files, then build one page at a time and show me before moving on.
- Ask before adding dependencies, a backend, or auth providers.
- No real credentials or personal data in the repo.
