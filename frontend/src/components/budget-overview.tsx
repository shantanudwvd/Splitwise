"use client"

import Link from "next/link"
import { useExpenses } from "@/components/expense-provider"
import { BudgetProgressCard } from "@/components/budget-progress-card"
import { Button } from "@/components/ui/button"
import { ChevronRightIcon, PlusIcon } from "@/components/icons"

export function BudgetOverview() {
  const { getAllBudgetProgress } = useExpenses()
  const allProgress = getAllBudgetProgress()

  // Show top 3 budgets, prioritizing ones near limit or over budget
  const sortedProgress = [...allProgress].sort((a, b) => {
    if (a.isOverBudget && !b.isOverBudget) return -1
    if (!a.isOverBudget && b.isOverBudget) return 1
    if (a.isNearLimit && !b.isNearLimit) return -1
    if (!a.isNearLimit && b.isNearLimit) return 1
    return b.percentUsed - a.percentUsed
  })

  const displayProgress = sortedProgress.slice(0, 3)

  if (allProgress.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Budget Tracking</h2>
        </div>
        <div className="text-center py-6">
          <p className="text-muted-foreground mb-4">No budgets set up yet</p>
          <Button asChild className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Link href="/budgets">
              <PlusIcon className="w-4 h-4 mr-2" />
              Create Budget
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const overBudgetCount = allProgress.filter((p) => p.isOverBudget).length
  const nearLimitCount = allProgress.filter((p) => p.isNearLimit).length

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-foreground">Budget Tracking</h2>
          <p className="text-sm text-muted-foreground">
            {overBudgetCount > 0 && <span className="text-red-600">{overBudgetCount} over budget</span>}
            {overBudgetCount > 0 && nearLimitCount > 0 && " · "}
            {nearLimitCount > 0 && <span className="text-amber-600">{nearLimitCount} near limit</span>}
            {overBudgetCount === 0 && nearLimitCount === 0 && "All budgets on track"}
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/budgets" className="text-emerald-600">
            View all <ChevronRightIcon className="w-4 h-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {displayProgress.map((progress) => (
          <BudgetProgressCard key={progress.budget.id} progress={progress} compact />
        ))}
      </div>
    </div>
  )
}
