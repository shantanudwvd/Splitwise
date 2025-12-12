export type Participant = {
  id: string
  name: string
}

export type Expense = {
  id: string
  description: string
  amount: number
  payerId: string
  participants: string[]
  createdAt: string
  currency?: string
  splitType?: string
  splits?: Array<{ userId: string; shareAmount: number }>
  category?: string
  categoryConfidence?: number | null
  groupId?: string | null
}

export type Settlement = {
  fromId: string
  toId: string
  amount: number
}

export type User = {
  id: string
  name: string
  email: string
}

export type Preferences = {
  currency: string
  autoIncludePayer: boolean
  showSettlements: boolean
  notificationsEnabled: boolean
  notifyGroupAdds: boolean
  notifyExpenseChanges: boolean
  notifyNews: boolean
  allowSuggestions: boolean
  timezone: string
  language: string
}

export type ReceiptItem = {
  id: string
  name: string
  quantity: number
  unit_price: number
  total_price: number
}

export type Receipt = {
  merchant_name: string | null
  date: string | null
  currency: string
  items: ReceiptItem[]
  subtotal: number
  tax: number
  tip: number
  fees: number
  total: number
}

export type SplitRuleSuggestion = {
  ruleName: string
  trigger: { type: string; value: string }
  participants: string[]
  splitType: string
  splits?: Array<{ userId: string; shareAmount: number }>
  supportingExpenseIds: string[]
}

export type GroupInsights = {
  groupId: string | null
  timeRange: { startDate: string | null; endDate: string | null }
  totals: {
    overall: number
    byPerson: Record<string, number>
    byCategory: Record<string, number>
  }
  netBalances: Record<string, number>
}

export type SuspiciousExpense = {
  expenseId: string
  reason: string
  severity: 'low' | 'medium' | 'high'
}

export type Group = {
  id: string
  name: string
  ownerId: string
  memberCount: number
}
