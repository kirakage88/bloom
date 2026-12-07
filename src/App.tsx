import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { onWidgetCheck, syncDesktopSettings, syncWidgets } from './lib/desktop'
import { isDesktopApp } from './lib/platform'
import { themeKey } from './lib/theme'
import { useBloom } from './store/useBloom'
import { widgetTap } from './lib/widgets'
import { AlarmRunner } from './components/AlarmRunner'
import { AppLayout } from './components/AppLayout'
import AddHabit from './pages/AddHabit'
import EditHabit from './pages/EditHabit'
import HabitDetail from './pages/HabitDetail'
import Habits from './pages/Habits'
import History from './pages/History'
import Landing from './pages/Landing'
import Login from './pages/Login'
import { Placeholder } from './pages/Placeholder'
import Profile from './pages/Profile'
import Reminders from './pages/Reminders'
import Streaks from './pages/Streaks'
import Today from './pages/Today'

export default function App() {
  const hasProfile = useBloom((s) => s.profile !== null)
  const theme = useBloom((s) => s.settings.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = themeKey(theme)
  }, [theme])

  // Desktop app only: keep start-at-login and close-to-tray in step with the switches.
  const startAtLogin = useBloom((s) => s.settings.startAtLogin)
  const closeToTray = useBloom((s) => s.settings.closeToTray)
  useEffect(() => {
    if (isDesktopApp()) void syncDesktopSettings({ startAtLogin, closeToTray })
  }, [startAtLogin, closeToTray])

  const widgets = useBloom((s) => s.settings.widgets)
  useEffect(() => {
    if (isDesktopApp()) void syncWidgets(widgets)
  }, [widgets])

  // Check-offs made on a widget are recorded here, so only one window ever writes the data.
  useEffect(
    () =>
      onWidgetCheck((habitId) => {
        const { habits, checkins, tapHabit } = useBloom.getState()
        const tap = widgetTap(habits, checkins, habitId, new Date())
        if (tap) tapHabit(habitId, tap.key, tap.goal, tap.step)
      }),
    [],
  )

  return (
    <>
      {/* Outside the routes: alarms and reminders must run on every screen, including the landing
          page the desktop app starts on and the PIN lock. */}
      {hasProfile && <AlarmRunner />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route path="/today" element={<Today />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/habits/new" element={<AddHabit />} />
          <Route path="/habits/:id" element={<HabitDetail />} />
          <Route path="/habits/:id/edit" element={<EditHabit />} />
          <Route path="/streaks" element={<Streaks />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<History />} />
        </Route>
        <Route path="*" element={<Placeholder title="page not found" design="none" />} />
      </Routes>
    </>
  )
}
