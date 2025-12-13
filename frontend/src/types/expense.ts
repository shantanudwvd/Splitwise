export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface Expense {
  id: string
  description: string
  amount: number
  category: ExpenseCategory
  date: string
  paidBy: string
  splitWith: string[]
  splitType: "equal" | "exact" | "percentage"
  splits: { userId: string; amount: number }[]
  groupId?: string
  receipt?: string
  notes?: string
  aiCategorized?: boolean
  merchant?: string
  tags?: string[]
}

export type ExpenseCategory =
  | "food"
  | "transport"
  | "entertainment"
  | "utilities"
  | "shopping"
  | "travel"
  | "health"
  | "rent"
  | "other"

export interface Group {
  id: string
  name: string
  members: string[]
  memberCount?: number
  color: string
  icon: string
  createdAt: string
}

export interface Friend {
  id: string
  name: string
  email: string
  avatar?: string
  balance: number
}

export interface Balance {
  friendId: string
  amount: number
}

export interface Activity {
  id: string
  type: "expense_added" | "payment_made" | "group_created" | "friend_added"
  description: string
  amount?: number
  date: string
  userId: string
}

export interface AIInsight {
  id: string
  type: "spending_trend" | "saving_tip" | "unusual_expense" | "budget_alert"
  title: string
  description: string
  priority: "low" | "medium" | "high"
  category?: ExpenseCategory
  amount?: number
  date: string
}

export interface Budget {
  id: string
  category: ExpenseCategory
  limit: number
  period: "weekly" | "monthly" | "yearly"
  startDate: string
  alertThreshold: number // percentage at which to alert (e.g., 80 means alert at 80% spent)
}

export interface BudgetProgress {
  budget: Budget
  spent: number
  remaining: number
  percentUsed: number
  isOverBudget: boolean
  isNearLimit: boolean
}
