# Changelog

All notable changes to Bloom are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

How to use this file: add each change under `## [Unreleased]` as you make it. When you release, rename that heading to the new version and date, start a fresh empty `[Unreleased]` above it, and keep the version in `package.json` and `src-tauri/tauri.conf.json` the same. The release workflow uses the matching version section below as the release description.

## [Unreleased]

### Added

- **Flower garden:** the Streaks page now has a little round hill planted with a flower for each of your habits, grown to the stage it has reached (sprout, bud or full bloom). Tap a flower to see it and open the habit.
- **Desktop widgets (Windows app):** add any of four framed widgets to your desktop from Profile: flower garden, streak garden, today's habits (you can check them off there) and alarms. Drag them by the title bar, lock them in place, and they remember where you left them. Habit and alarm names are hidden when you use a PIN.

### Fixed

- **Alarms and reminders:** they now run on every screen, including the opening page and the PIN lock. Before, nothing rang until you had opened a page inside the app.
- **Windows app:** alarms are no longer slowed down while the window is minimized or hidden in the tray.
- **Phone and iPad:** the bottom bar now has a "habits" tab, so you can see and edit all your habits. Profile is opened from the round button at the top.

## [0.1.0] - 2026-12-03

First release of Bloom, a cute habit tracker with streaks, reminders and alarms. Everything stays on your device: no account, no server.

### Added

- **Habits:** plant habits with a color, flower, folder, days of the week, daily goal, step size and an optional reminder time. Search and filter by folder, archive or delete, and see the last 7 days on each card.
- **Today:** a checklist with instant check-off (tap, or hold to finish), a progress bar, week hearts, a streak garden preview and a rest-day card.
- **Streaks:** a full-year garden with a per-habit filter, a ranking, six badges, and streak freezes (start with 2, earn more with perfect weeks, spent automatically on a missed day).
- **Habit detail:** a month calendar where you can fix a missed day, stat tiles, and a flower that grows from sprout to bud to full bloom with your best streak.
- **Reminders:** grouped by morning, afternoon and night with a switch each, quiet hours, and four vibes: bestie, calm, hype and boyfriend.
- **Alarms:** one-time or repeating alarms with five synthesized sounds (chime, bell, bubble, harp, pixel), volume, snooze, and a missed-alarm note when Bloom was closed.
- **History:** a timeline of check-ins, alarms and habit changes with filters.
- **Profile:** a local profile with an optional PIN lock, three color themes, confetti and soft sounds, JSON backup export and import, log out, and delete account.
- **Windows desktop app:** a one-click installer with Windows notifications, start at login, and a system tray icon that keeps alarms ringing when the window is closed. Only one copy runs at a time.
- **iPhone and iPad (web app):** a layout built for phones with a bottom tab bar, a Home Screen icon, an add-to-Home-Screen tip, and two ways to get alerts: export alarms and reminders to Calendar, or use alarm mode to keep Bloom awake overnight.
- **Website:** deployed to GitHub Pages automatically on every push to `main`.

### Known limitations

- The Windows installer is not code-signed, so Windows may show "protected your PC". Choose "More info", then "Run anyway".
- On iPhone and iPad, Bloom can only ring while it is open. Calendar alerts use the standard iOS sound and are a snapshot, so changes in Bloom need a new export.
- Windows notifications have no Snooze or Dismiss buttons; those are in the Bloom window.
- The desktop app needs internet the first time to load its fonts.

[Unreleased]: https://github.com/kirakage88/bloom/compare/v0.1.0...HEAD

[0.1.0]: https://github.com/kirakage88/bloom/releases/tag/v0.1.0
