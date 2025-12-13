"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Moon, Sun } from 'lucide-react'
import type { Group } from '@/types'
import { Button } from './ui/button'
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
  theme,
  onToggleTheme,
}: {
  currentUserName: string
  onSignOut: () => void
  groups: Group[]
  activeGroupId: string | null
  onGroupChange: (id: string | null) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}) => {
  const pathname = usePathname()
  const links = [
    { href: '/', label: 'DASHBOARD' },
    { href: '/people', label: 'PEOPLE' },
    { href: '/expenses', label: 'EXPENSES' },
    { href: '/profile', label: 'PROFILE' },
  ]

  return (
    <nav className="sticky top-0 z-20 border-b-2 border-black bg-white">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 py-4 md:px-12 md:py-5">
        {/* Swiss: Flush-left logo with geometric accent */}
        <div className="flex items-center gap-4">
          <div className="h-3 w-3 bg-[#FF4F00]" />
          <Link 
            href="/" 
            className="text-xl font-bold tracking-[-0.02em] text-black transition-opacity hover:opacity-70"
            style={{ textAlign: 'left' }}
          >
            SPLITWISE
          </Link>
        </div>

        {/* Desktop Navigation: Swiss grid alignment */}
        <div className="hidden items-center gap-0 md:flex">
          {links.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'text-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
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
          <select
            value={activeGroupId ?? ''}
            onChange={(event) => onGroupChange(event.target.value || null)}
            className="h-9 text-xs uppercase tracking-[0.08em] rounded-md border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">PERSONAL</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name.toUpperCase()} ({group.memberCount})
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleTheme}
            className="h-9 border-2 border-black bg-white px-3 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? (
              <span className="flex items-center gap-2">
                <Sun className="h-4 w-4" />
                LIGHT
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Moon className="h-4 w-4" />
                DARK
              </span>
            )}
          </Button>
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
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                SESSION
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={onSignOut}
                className="text-xs font-medium uppercase tracking-[0.08em] text-black"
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
                  <select
                    value={activeGroupId ?? ''}
                    onChange={(event) => onGroupChange(event.target.value || null)}
                    className="h-10 w-full text-xs uppercase tracking-[0.08em] rounded-md border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">PERSONAL</option>
                    {groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.name.toUpperCase()} ({group.memberCount})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="border-b-2 border-black p-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onToggleTheme}
                    className="h-10 w-full border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
                  >
                    {theme === 'dark' ? 'LIGHT MODE' : 'DARK MODE'}
                  </Button>
                </div>
                {links.map((link) => {
                  const active = pathname === link.href
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                        active
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'border-b border-black text-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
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
