import { Link, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import type { Group } from '@/types'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select } from './ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet'

export const NavBar = ({
  currentUserName,
  onSignOut,
  groups,
  activeGroupId,
  onGroupChange,
}: {
  currentUserName: string
  onSignOut: () => void
  groups: Group[]
  activeGroupId: string | null
  onGroupChange: (id: string | null) => void
}) => {
  const location = useLocation()
  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/people', label: 'People' },
    { to: '/expenses', label: 'Expenses' },
    { to: '/profile', label: 'Profile' },
  ]

  return (
    <nav className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 md:py-4">
        <div className="flex items-center gap-3">
          <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-sky-400 to-indigo-500" />
          <Link to="/" className="text-lg font-semibold tracking-tight">
            splitwise
          </Link>
        </div>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = location.pathname === link.to
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Select
            value={activeGroupId ?? ''}
            onChange={(event) => onGroupChange(event.target.value || null)}
            className="h-9 w-[170px]"
          >
            <option value="">Personal</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name} ({group.memberCount})
              </option>
            ))}
          </Select>
          <Badge variant="outline" className="text-xs">
            {currentUserName}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm">
                Account
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Session</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onSignOut}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-background/90">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-sky-400 to-indigo-500" />
                  splitwise
                </SheetTitle>
              </SheetHeader>
              <div className="mt-4 flex flex-col gap-2">
                <Select
                  value={activeGroupId ?? ''}
                  onChange={(event) => onGroupChange(event.target.value || null)}
                  className="h-10"
                >
                  <option value="">Personal</option>
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name} ({group.memberCount})
                    </option>
                  ))}
                </Select>
                {links.map((link) => {
                  const active = location.pathname === link.to
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`rounded-md px-3 py-2 text-sm transition ${
                        active
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                      }`}
                    >
                      {link.label}
                    </Link>
                  )
                })}
                <div className="mt-4 flex items-center gap-2">
                  <Badge variant="outline">{currentUserName}</Badge>
                  <Button variant="outline" size="sm" onClick={onSignOut}>
                    Sign out
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  )
}
