import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import type { Group, User } from '../types'
import { Sidebar } from '../components/Sidebar'
import { MobileNav } from '../components/MobileNav'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet'
import { Button } from '../components/ui/button'
import { MenuIcon, XIcon, MoonIcon, SunIcon, LayoutDashboard, Users, Receipt, User as UserIcon } from 'lucide-react'
import { cn } from '../lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu'

export const ProtectedLayout = ({
  currentUser,
  onSignOut,
  groups,
  activeGroupId,
  onGroupChange,
  theme,
  onToggleTheme,
}: {
  currentUser: User | null
  onSignOut: () => void
  groups: Group[]
  activeGroupId: string | null
  onGroupChange: (id: string | null) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  
  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'People', href: '/people', icon: Users },
    { name: 'Expenses', href: '/expenses', icon: Receipt },
    { name: 'Profile', href: '/profile', icon: UserIcon },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        currentUser={currentUser}
        groups={groups}
        activeGroupId={activeGroupId}
        onGroupChange={onGroupChange}
      />
      <div className="lg:pl-64">
        <div className="flex items-center justify-between h-16 px-4 lg:px-6 border-b border-border bg-background">
          {/* Mobile menu button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button
                className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-muted transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] border-r border-border bg-card p-0">
              <SheetHeader className="border-b border-border p-6">
                <SheetTitle className="flex items-center gap-4 text-left">
                  <div className="h-3 w-3 rounded bg-[#FF4F00]" />
                  <span className="text-xl font-semibold text-foreground">SPLITWISE</span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col h-[calc(100vh-80px)]">
                <div className="px-3 py-4 border-b border-border">
                  <select
                    value={activeGroupId ?? ''}
                    onChange={(e) => onGroupChange(e.target.value || null)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground shadow-xs transition-[color,box-shadow] focus:outline-none focus:border-ring focus:ring-ring/50 focus:ring-[3px]"
                  >
                    <option value="">PERSONAL</option>
                    {groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.name.toUpperCase()} ({group.memberCount})
                      </option>
                    ))}
                  </select>
                </div>
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                  {navigation.map((item) => {
                    const isActive = location.pathname === item.href
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-[#FF4F00]/10 text-[#FF4F00]'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                      >
                        <item.icon className="w-5 h-5" />
                        {item.name.toUpperCase()}
                      </Link>
                    )
                  })}
                </nav>
                <div className="border-t-2 border-black p-3">
                  <div className="flex items-center gap-3 px-3 py-3">
                    {currentUser?.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.name}
                        className="w-8 h-8 rounded-full border-2 border-black object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full border-2 border-black bg-[#FF4F00] flex items-center justify-center">
                        <span className="text-white font-bold text-xs">
                          {(currentUser?.name?.trim()?.[0] ?? '?').toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {currentUser?.name ?? 'User'}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{currentUser?.email ?? ''}</p>
                    </div>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {/* Logo for mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FF4F00] flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-semibold text-foreground">SPLITWISE</span>
          </div>

          {/* Search - hidden on mobile */}
          <div className="hidden lg:flex items-center flex-1 max-w-md">
            <div className="relative w-full">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search expenses, people, groups..."
                className="w-full h-9 pl-10 pr-4 rounded-md border border-input bg-background text-sm shadow-xs placeholder:text-muted-foreground focus:outline-none focus:border-ring focus:ring-ring/50 focus:ring-[3px] transition-[color,box-shadow]"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="hidden lg:flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? (
                <span className="flex items-center gap-2">
                  <SunIcon className="h-4 w-4" />
                  LIGHT
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <MoonIcon className="h-4 w-4" />
                  DARK
                </span>
              )}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  {currentUser?.name ?? 'User'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Session</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onSignOut}>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile avatar */}
          {currentUser?.avatarUrl ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full border border-border object-cover lg:hidden"
            />
          ) : (
            <div className="w-8 h-8 rounded-full border border-border bg-[#FF4F00] flex items-center justify-center lg:hidden">
              <span className="text-white font-bold text-xs">
                {(currentUser?.name?.trim()?.[0] ?? '?').toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <main className="pb-20 lg:pb-0">
          <div className="p-4 lg:p-6">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
