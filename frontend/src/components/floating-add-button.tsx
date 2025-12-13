"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PlusIcon } from "@/components/icons"
import { cn } from "@/lib/utils"

const HIDDEN_PATHS = ["/add-expense", "/login", "/logout", "/settings", "/profile"]

export function FloatingAddButton() {
  const pathname = usePathname()
  const hidden = HIDDEN_PATHS.includes(pathname || "")

  if (hidden) return null

  return (
    <Link
      href="/add-expense"
      className={cn(
        "fixed z-40 right-4 bottom-20 lg:bottom-8",
        "inline-flex items-center gap-2 rounded-full px-4 py-3",
        "bg-white/90 text-emerald-700 shadow-[0_10px_30px_rgba(16,185,129,0.22)] backdrop-blur",
        "border border-emerald-100 hover:border-emerald-200 hover:shadow-[0_12px_34px_rgba(16,185,129,0.28)]",
        "transition-all duration-200",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
      )}
    >
      <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-inner">
        <PlusIcon className="w-4 h-4 text-white" />
      </div>
      <span className="font-semibold text-sm pr-1">Add expense</span>
    </Link>
  )
}
