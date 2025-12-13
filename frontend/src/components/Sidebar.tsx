"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  DashboardIcon,
  GroupIcon,
  FriendsIcon,
  ActivityIcon,
  InsightsIcon,
  SettingsIcon,
  WalletIcon,
} from "@/components/icons"
import { useExpenses } from "@/components/expense-provider"

const navigation = [
  { name: "Dashboard", href: "/", icon: DashboardIcon },
  { name: "Expenses", href: "/expenses", icon: ActivityIcon },
  { name: "Groups", href: "/groups", icon: GroupIcon },
  { name: "Friends", href: "/friends", icon: FriendsIcon },
  { name: "Budgets", href: "/budgets", icon: WalletIcon },
  { name: "Activity", href: "/activity", icon: ActivityIcon },
  { name: "AI Insights", href: "/insights", icon: InsightsIcon },
]

export function Sidebar() {
  const { currentUser } = useExpenses()
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-border bg-card">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        <span className="font-semibold text-lg text-foreground">SplitAI</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Settings and Profile */}
      <div className="border-t border-border p-3 space-y-1">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            pathname === "/settings"
              ? "bg-emerald-500/10 text-emerald-600"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <SettingsIcon className="w-5 h-5" />
          Settings
        </Link>
        {currentUser && (
          <div className="flex items-center gap-3 px-3 py-3">
            <img src={currentUser.avatar || "/placeholder.svg"} alt={currentUser.name} className="w-8 h-8 rounded-full" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
