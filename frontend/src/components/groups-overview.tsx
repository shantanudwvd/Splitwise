"use client"

import Link from "next/link"
import { useExpenses } from "@/components/expense-provider"
import { ChevronRightIcon } from "@/components/icons"

export function GroupsOverview() {
  const { groups, expenses } = useExpenses()

  const getGroupTotal = (groupId: string) => {
    return expenses.filter((e) => e.groupId === groupId).reduce((acc, e) => acc + e.amount, 0)
  }

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <h2 className="font-semibold text-foreground">Your Groups</h2>
        <Link href="/groups" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
          View all
          <ChevronRightIcon className="w-4 h-4" />
        </Link>
      </div>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {groups.map((group) => (
          <Link
            key={group.id}
            href={`/groups/${group.id}`}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
              style={{ backgroundColor: `${group.color}20` }}
            >
              {group.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{group.name}</p>
              <p className="text-xs text-muted-foreground">${getGroupTotal(group.id).toFixed(2)} total</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
