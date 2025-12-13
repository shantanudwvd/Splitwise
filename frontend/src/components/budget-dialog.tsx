import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useExpenses } from "@/components/expense-provider"
import { categoryConfig } from "@/lib/store"
import type { Budget, ExpenseCategory } from "@/types/expense"

interface BudgetDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editBudget?: Budget | null
}

export function BudgetDialog({ open, onOpenChange, editBudget }: BudgetDialogProps) {
  const { addBudget, updateBudget, budgets } = useExpenses()

  const [category, setCategory] = useState<ExpenseCategory>(editBudget?.category || "food")
  const [limit, setLimit] = useState(editBudget?.limit?.toString() || "")
  const [period, setPeriod] = useState<"weekly" | "monthly" | "yearly">(editBudget?.period || "monthly")
  const [alertThreshold, setAlertThreshold] = useState(editBudget?.alertThreshold?.toString() || "80")

  // Get categories that don't already have budgets (unless editing)
  const availableCategories = Object.keys(categoryConfig).filter(
    (cat) => editBudget?.category === cat || !budgets.some((b) => b.category === cat),
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!limit || Number.parseFloat(limit) <= 0) return

    const budgetData: Budget = {
      id: editBudget?.id || `budget-${Date.now()}`,
      category,
      limit: Number.parseFloat(limit),
      period,
      startDate: editBudget?.startDate || new Date().toISOString().split("T")[0],
      alertThreshold: Number.parseInt(alertThreshold),
    }

    if (editBudget) {
      updateBudget(editBudget.id, budgetData)
    } else {
      addBudget(budgetData)
    }

    onOpenChange(false)
    resetForm()
  }

  const resetForm = () => {
    setCategory("food")
    setLimit("")
    setPeriod("monthly")
    setAlertThreshold("80")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{editBudget ? "Edit Budget" : "Create Budget"}</DialogTitle>
          <DialogDescription>
            {editBudget ? "Update your budget settings." : "Set a spending limit for a category."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)} disabled={!!editBudget}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">
                        <span>{categoryConfig[cat].icon}</span>
                        <span>{categoryConfig[cat].label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="limit">Budget Limit ($)</Label>
              <Input
                id="limit"
                type="number"
                step="0.01"
                min="0"
                placeholder="500.00"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="period">Period</Label>
              <Select value={period} onValueChange={(v) => setPeriod(v as "weekly" | "monthly" | "yearly")}>
                <SelectTrigger id="period">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="alert">Alert Threshold (%)</Label>
              <Input
                id="alert"
                type="number"
                min="50"
                max="100"
                placeholder="80"
                value={alertThreshold}
                onChange={(e) => setAlertThreshold(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Get notified when spending reaches this percentage of your budget
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {editBudget ? "Update" : "Create"} Budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
