"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { DashboardIcon, GroupIcon, WalletIcon, ActivityIcon, PlusIcon } from "@/components/icons"

const navigation = [
  { name: "Home", href: "/", icon: DashboardIcon },
  { name: "Expenses", href: "/expenses", icon: ActivityIcon },
  { name: "Groups", href: "/groups", icon: GroupIcon },
  { name: "Add", href: "/add-expense", icon: PlusIcon, isAdd: true },
  { name: "Budgets", href: "/budgets", icon: WalletIcon },
  { name: "Activity", href: "/activity", icon: ActivityIcon },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex items-center justify-around py-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href

          if (item.isAdd) {
            return (
              <Link key={item.name} href={item.href} className="flex flex-col items-center justify-center -mt-6">
                <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
              </Link>
            )
          }

          return (
              <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2",
                isActive ? "text-emerald-600" : "text-muted-foreground",
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs">{item.name}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
