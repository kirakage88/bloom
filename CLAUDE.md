# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Bloom — cute habit tracker

Habit-tracker web app with reminders and GitHub-style streak grids. Cute pink theme aimed at girls. The visual design already exists as two design canvases; this repo implements it as a real, working app.

## Current state
- The scaffold is done: config, Tailwind tokens, logic in `src/lib` with tests, Zustand store, router, shared Header, phone `TabBar`, and PWA files. Pages are built one at a time from `designs/pages/`; unbuilt ones are still a `Placeholder` in `src/App.tsx`. Done: Landing (`src/pages/Landing.tsx`, parts in `src/pages/landing/`) and Login (`src/pages/Login.tsx`, parts in `src/pages/login/`). Login is a local profile: name plus optional PIN (`lib/pin.ts`, salted SHA-256), no email, password or Google. `AppLayout` redirects to `/login` when there is no profile or the profile is PIN-locked; the in-memory `unlocked` flag in `useBloom` resets on reload. "Log out" on the Profile page should call `lock()` (for a profile without a PIN it only navigates to `/login`). The Landing page has its own header; the shared `Header` is for app pages only.
- `src/lib` holds the tested logic: `streaks.ts`, `reminders.ts`, `storage.ts` (the single persistence interface), `dates.ts` (injectable clock, year grid), `seed.ts` (demo data). `src/store/useBloom.ts` wires storage into Zustand; `?demo` loads sample data in memory only and never writes to localStorage.
- PWA: `public/manifest.webmanifest`, `public/icon.svg`, `public/sw.js` (offline cache + notification click). The service worker registers in production builds only. Bump `CACHE_VERSION` in `sw.js` on each release.
- Reminder scheduling is not wired to the service worker yet; `nextReminderTime` in `lib/reminders.ts` is the tested core to build it on.
- Tailwind is pinned to v3 so `tailwind.config.js` holds the tokens.

## Source of truth for design
- Canvas 1, "Bloom — Cute Habit Tracker Design": palette, typography, mood board, components, figures, sample. Exported to `designs/foundations/`. (slug d61fa290-a773-474b-972b-0aebb00efa63)
- Canvas 2, "Bloom — Website Pages": the nine page designs plus a shared Header. Exported to `designs/pages/` (`Main`=Landing, `Login`, `Today`, `Habits`, `AddHabit`, `HabitDetail`, `Streaks`, `Reminders`, `Profile`, `Header`). (slug 5e436a9c-836a-4300-97ee-8a55a3b0bf3a)
- Canvas 2 wins over Canvas 1 wherever they differ. Canvas 1 is older and still shows "Wednesday".
- The exports are `.dc.html` files: a template inside `<x-dc>` plus a `DCLogic` script holding sample state. Read the inline styles for exact colors, sizes and spacing, and open the matching file before building any page. Do not guess the look from this file alone.
- `designs/` is reference only and must not be shipped or imported by the app. Each canvas's `canvas.json` gives board titles and layout.

## Stack (defaults, change if I say so)
- Vite + React + TypeScript, React Router, Tailwind CSS with the tokens below in `tailwind.config`.
- Local-only app: no backend, no server, no online database, no auth provider. It builds to static files and all data stays in the user's browser on that device.
- State: Zustand. Persistence: localStorage first (IndexedDB if data outgrows it), with the storage layer behind one interface so a backend could replace it later. Include JSON export/import (in Profile) as the backup path, since clearing site data erases everything.
- Reminders: Web Notifications API plus a service worker. No server push in v1.
- Desktop: ships as a Windows `.exe` via Tauri (chosen over Electron for installer size and memory; Rust is already installed on the user's machine). Added only after the nine pages are built; the web code stays unchanged and Tauri is a thin wrapper in `src-tauri/`. Confirm the Windows C++ Build Tools and WebView2 are present before scaffolding, and ask before adding the Tauri packages. Because files ship inside the app, the service worker is optional there; the PWA files stay for the browser build. The browser Notifications API is unreliable in the Tauri webview, so reminders go through a small adapter that uses Tauri's notification plugin in the desktop app and `Notification` in the browser. Reminders can use the system tray.
- Dates: date-fns. Tests: Vitest + Testing Library.

## Pages (build in this order)
1. Landing: "grow cute little habits" hero, tilted pink to-do card with the mascot, "what's inside", streak-garden banner, 3 how-it-works steps, sign-up CTA.
2. Login / Signup: one card with a sign up / log in tab switch, sky card beside it with example reminder bubbles. Local only: "sign up" creates a local profile (name, no password); "log in" selects or unlocks it. An optional PIN is a client-side privacy lock, not real security (label it that way in the UI). Never send credentials anywhere.
3. Today: greeting, current and longest streak, today's habits checklist with progress bar, reminders card, week hearts, streak garden preview.
4. Habits: search, folder filter chips, habit cards with the last 7 days, "plant a new habit" card, archived banner.
5. Add habit: form with starter ideas, color, folder, days of week, reminder time, daily goal, note, and a live preview card.
6. Habit detail: streak card, stat tiles, month calendar where tapping a day fixes a missed check-in, badge progress, habit settings.
7. Streaks: full-year garden with per-habit filter, streak ranking, badge shelf.
8. Reminders: grouped morning / afternoon / night with on/off switches, tone picker (bestie / calm / hype) that changes the message text, quiet hours, delivery channel.
9. Profile and settings: profile card, theme picker, toggles (confetti, cute sounds, auto-use streak freeze), account (local profile, optional PIN, export/import data), log out (locks the app, keeps data), delete account (wipes local data after confirmation).

The shared Header is one component, used on every app page. Phone layout uses a bottom tab bar: today, streaks, a raised "+" button, remind, me.

## Build order after the pages
1. Build all nine pages, static and functional, with no animation work. Do not add motion early beyond what already exists (progress-bar width transition, opt-in confetti when its toggle is built).
2. Animation pass, once the pages are finalized: page and card entrances, check-off pop, streak-grid fill, mascot touches. CSS-first (transitions and keyframes); ask before adding an animation library. Every animation must be disabled or reduced under `prefers-reduced-motion` (the global rule in `src/index.css` already shortens durations), and check-off must still feel instant.
3. Tauri desktop wrapper (see Stack).

## Design tokens
- Pink `#F4A6C6`, deep pink `#C93A72`, blush `#FBD3E3`, card cream `#FFF4F8`, border pink `#F3B6CD`
- Ink navy `#2B3A6B`, sky blue `#9DB6EC` (used as hard offset shadow), plum text `#6B1F45`
- Streak grid ramp, light to dark: `#FBE3EC #F7BCD3 #F28DB4 #DB4F88 #9E2A5A`
- Sky page background `#CFE0FF` with white dots (`radial-gradient(#fff 1.6px, transparent 1.6px)`); lighter dot variant `#D9E5FF`. The page is sky blue, not pink.
- Line blue `#A9BFEF` (2.5px outlines and rings on sky elements), periwinkle `#7C98E4` (sky cards, checker and clouds), butter `#FFE08A` (progress fill), raspberry `#C93A72` is the same as deep pink (add button, checks, date pill)
- Verified against the canvases: the pink, navy, sky, plum and streak ramp values above all match. Only `#FBE3EC` (ramp level 0) appears solely in the palette board.
- Fonts: Cherry Bomb One (headings), Baloo 2 (body), Pixelify Sans (small pixel labels and chips). Load from Google Fonts.
- Shapes: very round corners (cards 20–44px, pills 999px), 2.5–3px navy or pink outlines, hard offset shadows with no blur (e.g. `0 0 0 3px #fff, 8px 10px 0 #9DB6EC`; smaller cards use `4px 4px 0 #9DB6EC`), dotted sky-blue page background.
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
- `npm run dev`, `npm run build`, `npm run test`, `npm run lint`- Single test file: `npx vitest run src/lib/streaks.test.ts`; by name: `npx vitest run -t "streak"`
- Run build, lint and test before saying anything is done.

## Working style
- Plan first for anything touching more than 3 files, then build one page at a time and show me before moving on.
- Ask before adding dependencies, a backend, or auth providers.
- No real credentials or personal data in the repo.
