import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { themeKey } from './lib/theme'
import { useBloom } from './store/useBloom'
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
  const theme = useBloom((s) => s.settings.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = themeKey(theme)
  }, [theme])

  return (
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
  )
}
