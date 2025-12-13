"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useExpenses } from "@/components/expense-provider"
import { categoryConfig } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronRightIcon, SearchIcon, PlusIcon } from "@/components/icons"

type Filters = {
  query: string
  category: string
  group: string
  payer: string
}

export function AllExpensesPage() {
  const { expenses, groups, friends, currentUser } = useExpenses()
  const [filters, setFilters] = useState<Filters>({
    query: "",
    category: "all",
    group: "all",
    payer: "all",
  })

  const groupLookup = useMemo(() => Object.fromEntries(groups.map((g) => [g.id, g])), [groups])
  const friendLookup = useMemo(() => Object.fromEntries(friends.map((f) => [f.id, f])), [friends])

  const filtered = useMemo(() => {
    return expenses.filter((expense) => {
      const q = filters.query.toLowerCase().trim()
      if (q) {
        const haystack = `${expense.description} ${expense.merchant ?? ""}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      if (filters.category !== "all" && expense.category !== filters.category) return false
      if (filters.group !== "all") {
        if (!expense.groupId && filters.group !== "personal") return false
        if (expense.groupId && expense.groupId !== filters.group) return false
      }
      if (filters.payer !== "all") {
        if (expense.paidBy !== filters.payer) return false
      }
      return true
    })
  }, [expenses, filters])

  const payerOptions = [
    ...(currentUser ? [{ id: currentUser.id, name: "You" }] : []),
    ...friends.map((f) => ({ id: f.id, name: f.name })),
  ]

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm text-muted-foreground uppercase tracking-[0.14em]">Overview</p>
          <h1 className="text-2xl font-bold text-foreground">All Expenses</h1>
          <p className="text-muted-foreground">
            Browse, search, and filter everything you&apos;ve tracked.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="outline" className="border-border">
              <ChevronRightIcon className="w-4 h-4 rotate-180 mr-2" />
              Back to dashboard
            </Button>
          </Link>
          <Link href="/add-expense">
            <Button className="bg-emerald-500 hover:bg-emerald-600 text-white">
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        {/* Filters */}
        <Card className="rounded-2xl border border-border">
          <CardHeader className="flex flex-col gap-1">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-[0.14em]">
              Filters
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Combine filters to drill into any subset of expenses.
            </p>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <Label className="text-xs text-muted-foreground">Search</Label>
              <div className="relative mt-1">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search description or merchant..."
                  className="pl-9"
                  value={filters.query}
                  onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Category</Label>
              <select
                value={filters.category}
                onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="all">All</option>
                {Object.entries(categoryConfig).map(([key, config]) => (
                  <option key={key} value={key}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Group</Label>
              <select
                value={filters.group}
                onChange={(e) => setFilters((f) => ({ ...f, group: e.target.value }))}
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="all">All</option>
                <option value="personal">Personal</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Paid by</Label>
              <select
                value={filters.payer}
                onChange={(e) => setFilters((f) => ({ ...f, payer: e.target.value }))}
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="all">Anyone</option>
                {payerOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
          <div className="border-t border-border px-6 py-3 flex items-center justify-between text-sm text-muted-foreground">
            <p>
              Showing <span className="font-semibold text-foreground">{filtered.length}</span> of{" "}
              <span className="font-semibold text-foreground">{expenses.length}</span> expenses
            </p>
            <button
              className="text-sm text-emerald-600 hover:text-emerald-700"
              onClick={() =>
                setFilters({ query: "", category: "all", group: "all", payer: "all" })
              }
            >
              Clear filters
            </button>
          </div>
        </Card>
      </div>

      {/* List */}
      <Card className="rounded-2xl border border-border">
        <CardHeader className="flex flex-col gap-0">
          <CardTitle className="text-lg">Expense history</CardTitle>
          <p className="text-xs text-muted-foreground">Sorted newest → oldest</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-lg font-semibold text-foreground">No expenses found</p>
              <p className="text-muted-foreground">Try adjusting your filters or add a new expense.</p>
              <Link href="/add-expense">
                <Button className="bg-emerald-500 hover:bg-emerald-600 text-white">
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Add Expense
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((expense) => {
                const category = categoryConfig[expense.category || "other"] || categoryConfig.other
                const group = expense.groupId ? groupLookup[expense.groupId] : null
                const payer =
                  expense.paidBy === currentUser?.id
                    ? "You"
                    : friendLookup[expense.paidBy]?.name || "Unknown"
                return (
                  <div key={expense.id} className="flex flex-col gap-2 px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${category.color ?? '#10B981'}20` }}
                      >
                        {category.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground truncate">{expense.description}</p>
                          {expense.aiCategorized && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              AI
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {payer} • {expense.date} {group ? `• ${group.name}` : "• Personal"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">${expense.amount.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          {category.label} • {expense.splitWith.length + 1} people
                        </p>
                      </div>
                    </div>
                    {expense.merchant ? (
                      <p className="text-xs text-muted-foreground pl-13">Merchant: {expense.merchant}</p>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
