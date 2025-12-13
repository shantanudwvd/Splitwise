"use client"

import { useExpenses } from "@/components/expense-provider"
import { BalanceCard } from "@/components/balance-card"
import { RecentExpenses } from "@/components/recent-expenses"
import { GroupsOverview } from "@/components/groups-overview"
import { FriendsBalances } from "@/components/friends-balances"
import { AIInsightsPreview } from "@/components/ai-insights-preview"
import { BudgetOverview } from "@/components/budget-overview"
import { LoaderIcon } from "@/components/icons"

export function DashboardPage() {
  const { loading, error } = useExpenses()

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <LoaderIcon className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Track your shared expenses and balances</p>
        </div>
      </div>

      {/* Balance Cards */}
      <BalanceCard />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Recent Expenses */}
        <div className="lg:col-span-2 space-y-6">
          <RecentExpenses />
          <GroupsOverview />
        </div>

        {/* Right Column - Balances & Insights */}
        <div className="space-y-6">
          <BudgetOverview />
          <FriendsBalances />
          <AIInsightsPreview />
        </div>
      </div>
    </div>
  )
}
