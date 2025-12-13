"use client"

import { useState } from "react"
import { useExpenses } from "@/components/expense-provider"
import { BudgetProgressCard } from "@/components/budget-progress-card"
import { BudgetDialog } from "@/components/budget-dialog"
import { Button } from "@/components/ui/button"
import { PlusIcon, SparklesIcon } from "@/components/icons"
import { categoryConfig } from "@/lib/store"
import type { Budget } from "@/types"

export function BudgetsPage() {
  const { budgets, getAllBudgetProgress, deleteBudget, expenses } = useExpenses()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)

  const allProgress = getAllBudgetProgress()

  // Calculate total budget and spending
  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0)
  const totalSpent = allProgress.reduce((sum, p) => sum + p.spent, 0)
  const totalRemaining = totalBudget - totalSpent

  // Summary stats
  const overBudgetCount = allProgress.filter((p) => p.isOverBudget).length
  const nearLimitCount = allProgress.filter((p) => p.isNearLimit).length
  const onTrackCount = allProgress.filter((p) => !p.isOverBudget && !p.isNearLimit).length

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget)
    setDialogOpen(true)
  }

  const handleDelete = (budgetId: string) => {
    if (confirm("Are you sure you want to delete this budget?")) {
      deleteBudget(budgetId)
    }
  }

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open)
    if (!open) setEditingBudget(null)
  }

  // Get categories without budgets for suggestions
  const categoriesWithoutBudgets = Object.keys(categoryConfig).filter((cat) => !budgets.some((b) => b.category === cat))

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Budgets</h1>
          <p className="text-muted-foreground">Set spending limits and track your progress</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Budget
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted-foreground mb-1">Total Budget</p>
          <p className="text-2xl font-bold text-foreground">${totalBudget.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">per month</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
          <p className="text-2xl font-bold text-foreground">${totalSpent.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">this period</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted-foreground mb-1">Remaining</p>
          <p className={`text-2xl font-bold ${totalRemaining >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            ${Math.abs(totalRemaining).toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground">{totalRemaining >= 0 ? "left to spend" : "over budget"}</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted-foreground mb-1">Budget Status</p>
          <div className="flex items-center gap-2 mt-1">
            {overBudgetCount > 0 && (
              <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">{overBudgetCount} over</span>
            )}
            {nearLimitCount > 0 && (
              <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">{nearLimitCount} near</span>
            )}
            {onTrackCount > 0 && (
              <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-700">{onTrackCount} ok</span>
            )}
          </div>
        </div>
      </div>

      {/* Budget List */}
      {allProgress.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allProgress.map((progress) => (
            <BudgetProgressCard
              key={progress.budget.id}
              progress={progress}
              onEdit={() => handleEdit(progress.budget)}
              onDelete={() => handleDelete(progress.budget.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 rounded-xl border border-dashed border-border">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
            <SparklesIcon className="w-8 h-8 text-emerald-600" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">No budgets yet</h3>
          <p className="text-muted-foreground mb-4 max-w-sm mx-auto">
            Create your first budget to start tracking your spending and stay on top of your finances.
          </p>
          <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <PlusIcon className="w-4 h-4 mr-2" />
            Create Your First Budget
          </Button>
        </div>
      )}

      {/* AI Suggestions */}
      {categoriesWithoutBudgets.length > 0 && allProgress.length > 0 && (
        <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <SparklesIcon className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-semibold text-emerald-900 mb-1">AI Suggestion</h3>
              <p className="text-sm text-emerald-800 mb-3">
                Based on your spending history, consider adding budgets for:{" "}
                {categoriesWithoutBudgets.slice(0, 3).map((cat, i) => (
                  <span key={cat}>
                    {i > 0 && ", "}
                    <strong>{categoryConfig[cat].label}</strong>
                  </span>
                ))}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDialogOpen(true)}
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-100"
              >
                Add Budget
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Budget Dialog */}
      <BudgetDialog open={dialogOpen} onOpenChange={handleDialogClose} editBudget={editingBudget} />
    </div>
  )
}

