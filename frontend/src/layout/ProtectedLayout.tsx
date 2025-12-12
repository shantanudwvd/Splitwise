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
  <div className="app-shell min-h-screen bg-white text-black">
    <NavBar
      currentUserName={currentUser?.name ?? 'Account'}
      onSignOut={onSignOut}
      groups={groups}
      activeGroupId={activeGroupId}
      onGroupChange={onGroupChange}
    />
    {/* Swiss: Generous white space, strict grid alignment */}
    <main className="px-6 py-12 md:px-12 md:py-16">
      <div className="mx-auto w-full max-w-[1400px]">
        <Outlet />
      </div>
    </main>
  </div>
)
