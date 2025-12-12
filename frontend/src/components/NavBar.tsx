import { Link, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import type { Group } from '@/types'
import { Button } from './ui/button'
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
    { to: '/', label: 'DASHBOARD' },
    { to: '/people', label: 'PEOPLE' },
    { to: '/expenses', label: 'EXPENSES' },
    { to: '/profile', label: 'PROFILE' },
  ]

  return (
    <nav className="sticky top-0 z-20 border-b-2 border-black bg-white">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 py-4 md:px-12 md:py-5">
        {/* Swiss: Flush-left logo with geometric accent */}
        <div className="flex items-center gap-4">
          <div className="h-3 w-3 bg-[#FF4F00]" />
          <Link 
            to="/" 
            className="text-xl font-bold tracking-[-0.02em] text-black transition-opacity hover:opacity-70"
            style={{ textAlign: 'left' }}
          >
            SPLITWISE
          </Link>
        </div>

        {/* Desktop Navigation: Swiss grid alignment */}
        <div className="hidden items-center gap-0 md:flex">
          {links.map((link) => {
            const active = location.pathname === link.to
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'bg-black text-white'
                    : 'text-black hover:bg-black hover:text-white'
                }`}
                style={{ textAlign: 'left' }}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* Desktop Actions: Right-aligned, minimal */}
        <div className="hidden items-center gap-4 md:flex">
          <Select
            value={activeGroupId ?? ''}
            onChange={(event) => onGroupChange(event.target.value || null)}
            className="h-9 border-2 border-black bg-white text-xs font-medium uppercase tracking-[0.08em]"
          >
            <option value="">PERSONAL</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name.toUpperCase()} ({group.memberCount})
              </option>
            ))}
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-9 border-2 border-black bg-white px-4 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
              >
                {currentUserName.toUpperCase()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="border-2 border-black bg-white">
              <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                SESSION
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-black" />
              <DropdownMenuItem 
                onClick={onSignOut}
                className="text-xs font-medium uppercase tracking-[0.08em] text-black focus:bg-black focus:text-white"
              >
                SIGN OUT
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile Menu */}
        <div className="flex md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="h-9 w-9 border-2 border-black bg-white text-black hover:bg-black hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] border-r-2 border-black bg-white p-0">
              <SheetHeader className="border-b-2 border-black p-6">
                <SheetTitle className="flex items-center gap-4 text-left">
                  <div className="h-3 w-3 bg-[#FF4F00]" />
                  <span className="text-xl font-bold tracking-[-0.02em] text-black">SPLITWISE</span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-0 p-0">
                <div className="border-b-2 border-black p-4">
                  <Select
                    value={activeGroupId ?? ''}
                    onChange={(event) => onGroupChange(event.target.value || null)}
                    className="h-10 w-full border-2 border-black bg-white text-xs font-medium uppercase tracking-[0.08em]"
                  >
                    <option value="">PERSONAL</option>
                    {groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.name.toUpperCase()} ({group.memberCount})
                      </option>
                    ))}
                  </Select>
                </div>
                {links.map((link) => {
                  const active = location.pathname === link.to
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                        active
                          ? 'bg-black text-white'
                          : 'border-b border-black text-black hover:bg-black hover:text-white'
                      }`}
                      style={{ textAlign: 'left' }}
                    >
                      {link.label}
                    </Link>
                  )
                })}
                <div className="mt-auto border-t-2 border-black p-4">
                  <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                    {currentUserName.toUpperCase()}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={onSignOut}
                    className="h-9 w-full border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
                  >
                    SIGN OUT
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
