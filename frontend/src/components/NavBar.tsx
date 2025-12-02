import { Link, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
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
}: {
  currentUserName: string
  onSignOut: () => void
}) => {
  const location = useLocation()
  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/people', label: 'People' },
    { to: '/expenses', label: 'Expenses' },
    { to: '/profile', label: 'Profile' },
  ]

  return (
    <nav className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-sky-400 to-indigo-500" />
          <Link to="/" className="text-lg font-semibold tracking-tight">
            splitwise
          </Link>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => {
            const active = location.pathname === link.to
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  active ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Badge variant="outline">{currentUserName}</Badge>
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
                {links.map((link) => {
                  const active = location.pathname === link.to
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`rounded-md px-3 py-2 text-sm transition ${
                        active
                          ? 'bg-primary text-primary-foreground shadow'
                          : 'text-muted-foreground hover:text-foreground'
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
