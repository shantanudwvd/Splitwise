import { Outlet } from 'react-router-dom'
import type { User } from '../types'
import { NavBar } from '../components/NavBar'

export const ProtectedLayout = ({
  currentUser,
  onSignOut,
}: {
  currentUser: User | null
  onSignOut: () => void
}) => (
  <div className="app-shell bg-background text-foreground min-h-screen">
    <NavBar currentUserName={currentUser?.name ?? 'Account'} onSignOut={onSignOut} />
    <Outlet />
  </div>
)
