"use client"

import Link from "next/link"
import { useExpenses } from "@/components/expense-provider"
import { categoryConfig } from "@/lib/store"
import { ChevronRightIcon, SparklesIcon } from "@/components/icons"

export function RecentExpenses() {
  const { expenses, friends, currentUser } = useExpenses()
  const recentExpenses = expenses.slice(0, 5)

  const getUserName = (userId: string) => {
    if (currentUser && userId === currentUser.id) return "You"
    const friend = friends.find((f) => f.id === userId)
    return friend?.name || "Unknown"
  }

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <h2 className="font-semibold text-foreground">Recent Expenses</h2>
        <Link href="/expenses" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
          View all
          <ChevronRightIcon className="w-4 h-4" />
        </Link>
      </div>
      <div className="divide-y divide-border">
        {recentExpenses.map((expense) => {
          const category = categoryConfig[expense.category || "other"] || categoryConfig.other
          return (
            <div key={expense.id} className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition-colors">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                style={{ backgroundColor: `${category.color ?? '#10B981'}20` }}
              >
                {category.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground truncate">{expense.description}</p>
                  {expense.aiCategorized && <SparklesIcon className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                </div>
                <p className="text-sm text-muted-foreground">
                  {getUserName(expense.paidBy)} paid • {expense.date}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">${expense.amount.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">{expense.splitWith.length + 1} people</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
