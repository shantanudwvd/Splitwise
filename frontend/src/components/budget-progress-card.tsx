"use client"

import { cn } from "@/lib/utils"
import { categoryConfig } from "@/lib/store"
import type { BudgetProgress } from "@/types/expense"
import { Button } from "@/components/ui/button"
import { EditIcon, TrashIcon } from "@/components/icons"

interface BudgetProgressCardProps {
  progress: BudgetProgress
  onEdit?: () => void
  onDelete?: () => void
  compact?: boolean
}

export function BudgetProgressCard({ progress, onEdit, onDelete, compact = false }: BudgetProgressCardProps) {
  const { budget, spent, remaining, percentUsed, isOverBudget, isNearLimit } = progress
  const config = categoryConfig[budget.category]

  const getProgressColor = () => {
    if (isOverBudget) return "bg-red-500"
    if (isNearLimit) return "bg-amber-500"
    return "bg-emerald-500"
  }

  const getStatusText = () => {
    if (isOverBudget) return "Over budget!"
    if (isNearLimit) return "Near limit"
    return "On track"
  }

  const getStatusColor = () => {
    if (isOverBudget) return "text-red-600 bg-red-50"
    if (isNearLimit) return "text-amber-600 bg-amber-50"
    return "text-emerald-600 bg-emerald-50"
  }

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
          style={{ backgroundColor: `${config.color}20` }}
        >
          {config.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-foreground truncate">{config.label}</span>
            <span className={cn("text-xs px-2 py-0.5 rounded-full", getStatusColor())}>{getStatusText()}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", getProgressColor())}
              style={{ width: `${Math.min(percentUsed, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-muted-foreground">${spent.toFixed(0)} spent</span>
            <span className="text-xs text-muted-foreground">${budget.limit.toFixed(0)}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 rounded-xl border border-border bg-card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
            style={{ backgroundColor: `${config.color}20` }}
          >
            {config.icon}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{config.label}</h3>
            <p className="text-sm text-muted-foreground capitalize">{budget.period} budget</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {onEdit && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
              <EditIcon className="w-4 h-4" />
            </Button>
          )}
          {onDelete && (
            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={onDelete}>
              <TrashIcon className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold text-foreground">${spent.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">of ${budget.limit.toFixed(2)}</p>
          </div>
          <span className={cn("text-sm px-3 py-1 rounded-full font-medium", getStatusColor())}>{getStatusText()}</span>
        </div>

        <div className="space-y-2">
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-500", getProgressColor())}
              style={{ width: `${Math.min(percentUsed, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{percentUsed.toFixed(0)}% used</span>
            <span className={cn("font-medium", isOverBudget ? "text-red-600" : "text-emerald-600")}>
              {isOverBudget ? `-$${Math.abs(remaining).toFixed(2)} over` : `$${remaining.toFixed(2)} left`}
            </span>
          </div>
        </div>

        {isNearLimit && !isOverBudget && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-800">
              You've used {percentUsed.toFixed(0)}% of your {budget.period} {config.label.toLowerCase()} budget.
              Consider slowing down spending.
            </p>
          </div>
        )}

        {isOverBudget && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200">
            <p className="text-sm text-red-800">
              You've exceeded your {budget.period} budget by ${Math.abs(remaining).toFixed(2)}. Review your spending or
              adjust your budget.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
