"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useExpenses } from "@/components/expense-provider"
import { Button } from "@/components/ui/button"
import { categoryConfig } from "@/lib/store"
import { PlusIcon, ChevronRightIcon, SparklesIcon, ArrowUpIcon, ArrowDownIcon } from "@/components/icons"

export function GroupsDetailPage({ groupId }: { groupId: string }) {
  const router = useRouter()
  const { groups, expenses, friends, currentUser } = useExpenses()

  const group = groups.find((g) => g.id === groupId)
  const groupExpenses = expenses.filter((e) => e.groupId === groupId)

  if (!group) {
    return (
      <div className="p-4 lg:p-6">
        <p className="text-muted-foreground">Group not found</p>
        <Link href="/groups" className="text-emerald-600 hover:text-emerald-700">
          Back to groups
        </Link>
      </div>
    )
  }

  const getMemberDetails = (memberId: string) => {
    if (currentUser && memberId === currentUser.id) {
      return currentUser
    }
    return friends.find((f) => f.id === memberId)
  }

  const calculateMemberBalance = (memberId: string) => {
    let balance = 0
    groupExpenses.forEach((expense) => {
      const memberSplit = expense.splits.find((s) => s.userId === memberId)
      if (memberSplit) {
        if (expense.paidBy === memberId) {
          // They paid, so others owe them
          balance += expense.amount - memberSplit.amount
        } else {
          // They owe the payer
          balance -= memberSplit.amount
        }
      }
    })
    return balance
  }

  const totalSpent = groupExpenses.reduce((acc, e) => acc + e.amount, 0)

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Back link */}
      <Link href="/groups" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ChevronRightIcon className="w-4 h-4 mr-1 rotate-180" />
        Back to groups
      </Link>

      {/* Group Header */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: `${group.color || "#10B981"}20` }}
            >
              {group.icon || "🏠"}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{group.name}</h1>
              <p className="text-muted-foreground">{group.members?.length || group.memberCount} members</p>
            </div>
          </div>
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => router.push("/add-expense")}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div>
            <p className="text-sm text-muted-foreground">Total spent</p>
            <p className="text-xl font-bold text-foreground">${totalSpent.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Expenses</p>
            <p className="text-xl font-bold text-foreground">{groupExpenses.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses List */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-xl border border-border">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-semibold text-foreground">Group Expenses</h2>
            </div>
            <div className="divide-y divide-border">
              {groupExpenses.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-muted-foreground">No expenses yet</p>
                  <Button variant="outline" className="mt-4 bg-transparent" onClick={() => router.push("/add-expense")}>
                    Add First Expense
                  </Button>
                </div>
              ) : (
                groupExpenses.map((expense) => {
                  const category = categoryConfig[expense.category || "other"]
                  const payer = getMemberDetails(expense.paidBy)
                  return (
                    <div
                      key={expense.id}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition-colors"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        {category.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground truncate">{expense.description}</p>
                          {expense.aiCategorized && (
                            <SparklesIcon className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {payer?.name || "Unknown"} paid • {expense.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">${expense.amount.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">{expense.splitWith.length + 1} people</p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Members & Balances */}
        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-semibold text-foreground">Members</h2>
            </div>
            <div className="divide-y divide-border">
              {(group.members || []).map((memberId) => {
                const member = getMemberDetails(memberId)
                const balance = calculateMemberBalance(memberId)
                return (
                  <div key={memberId} className="flex items-center gap-3 px-6 py-4">
                    <img
                      src={member?.avatar || "/placeholder.svg?height=40&width=40"}
                      alt={member?.name || "Member"}
                      className="w-10 h-10 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {currentUser && memberId === currentUser.id ? "You" : member?.name}
                      </p>
                      <div className="flex items-center gap-1 text-sm">
                        {balance > 0 ? (
                          <>
                            <ArrowDownIcon className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">gets back ${balance.toFixed(2)}</span>
                          </>
                        ) : balance < 0 ? (
                          <>
                            <ArrowUpIcon className="w-3 h-3 text-red-500" />
                            <span className="text-red-500">owes ${Math.abs(balance).toFixed(2)}</span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">settled up</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


