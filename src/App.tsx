import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import { Placeholder } from './pages/Placeholder'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/today" element={<Placeholder title="today" design="Today" />} />
        <Route path="/habits" element={<Placeholder title="my habits" design="Habits" />} />
        <Route path="/habits/new" element={<Placeholder title="add a habit" design="AddHabit" />} />
        <Route path="/habits/:id" element={<Placeholder title="habit detail" design="HabitDetail" />} />
        <Route path="/streaks" element={<Placeholder title="streaks" design="Streaks" />} />
        <Route path="/reminders" element={<Placeholder title="reminders" design="Reminders" />} />
        <Route path="/profile" element={<Placeholder title="profile & settings" design="Profile" />} />
      </Route>
      <Route path="*" element={<Placeholder title="page not found" design="none" />} />
    </Routes>
  )
}
