import { Outlet } from 'react-router-dom'
import type { Group, User } from '../types'
import { NavBar } from '../components/NavBar'

export const ProtectedLayout = ({
  currentUser,
  onSignOut,
  groups,
  activeGroupId,
  onGroupChange,
}: {
  currentUser: User | null
  onSignOut: () => void
  groups: Group[]
  activeGroupId: string | null
  onGroupChange: (id: string | null) => void
}) => (
  <div className="app-shell min-h-screen bg-background text-foreground">
    <NavBar
      currentUserName={currentUser?.name ?? 'Account'}
      onSignOut={onSignOut}
      groups={groups}
      activeGroupId={activeGroupId}
      onGroupChange={onGroupChange}
    />
    <main className="px-4 py-6 md:px-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Outlet />
      </div>
    </main>
  </div>
)
