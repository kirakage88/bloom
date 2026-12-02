import { Navigate, Outlet } from 'react-router-dom'
import { useBloom } from '../store/useBloom'
import { Header } from './Header'
import { TabBar } from './TabBar'

export function AppLayout() {
  const profile = useBloom((s) => s.profile)
  const unlocked = useBloom((s) => s.unlocked)

  // No local profile yet, or a PIN-locked one: go to sign up / log in.
  if (!profile || !unlocked) return <Navigate to="/login" replace />

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:pb-10">
        <Outlet />
      </main>
      <TabBar />
    </>
  )
}
