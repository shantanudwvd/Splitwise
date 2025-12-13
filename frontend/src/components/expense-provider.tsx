"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import type {
  Expense,
  Group,
  Friend,
  Activity,
  AIInsight,
  Budget,
  BudgetProgress,
  ExpenseCategory,
  User,
} from "@/types/expense"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

// Simple cache with TTL (Time To Live)
interface CacheEntry {
  data: any
  timestamp: number
  ttl: number // Time to live in milliseconds
}

const cache = new Map<string, CacheEntry>()

// Cache helper functions
const getCacheKey = (endpoint: string, options?: RequestInit): string => {
  const method = options?.method || 'GET'
  const body = options?.body ? JSON.stringify(options.body) : ''
  return `${method}:${endpoint}:${body}`
}

const getCached = (key: string): any | null => {
  const entry = cache.get(key)
  if (!entry) return null
  
  const now = Date.now()
  if (now - entry.timestamp > entry.ttl) {
    cache.delete(key)
    return null
  }
  
  return entry.data
}

const setCached = (key: string, data: any, ttl: number = 30000): void => {
  cache.set(key, {
    data,
    timestamp: Date.now(),
    ttl,
  })
}

// Clear cache for specific endpoint pattern
const clearCachePattern = (pattern: string): void => {
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key)
    }
  }
}

interface ExpenseContextType {
  authToken: string | null
  setAuthToken: (token: string | null) => void
  signOut: () => void
  currentUser: User | null
  preferences: { currency: string }
  expenses: Expense[]
  groups: Group[]
  friends: Friend[]
  activities: Activity[]
  insights: AIInsight[]
  budgets: Budget[]
  loading: boolean
  error: string | null
  refreshData: () => Promise<void>
  addExpense: (expense: Expense) => Promise<void>
  addGroup: (group: Group) => Promise<void>
  addFriend: (friend: Friend) => Promise<void>
  addActivity: (activity: Activity) => Promise<void>
  updateFriendBalance: (friendId: string, amount: number) => Promise<void>
  settleUp: (friendId: string) => Promise<void>
  getTotalBalance: () => number
  getOwedToYou: () => number
  getYouOwe: () => number
  addBudget: (budget: Budget) => Promise<void>
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>
  deleteBudget: (id: string) => Promise<void>
  getBudgetProgress: (budgetId: string) => BudgetProgress | null
  getAllBudgetProgress: () => BudgetProgress[]
  getSpendingByCategory: (category: ExpenseCategory, period: "weekly" | "monthly" | "yearly") => number
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined)

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [authToken, setAuthTokenState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('splitwise-token')
  })
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [preferences, setPreferences] = useState<{ currency: string }>({ currency: 'USD' })
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [friends, setFriends] = useState<Friend[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const setAuthToken = useCallback((token: string | null) => {
    setAuthTokenState(token)
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('splitwise-token', token)
      } else {
        localStorage.removeItem('splitwise-token')
      }
    }
  }, [])

  // API helper with retry logic and caching (bound to current token)
  const apiCall = useCallback(
    async (endpoint: string, options: RequestInit = {}, retries = 3, useCache = true): Promise<any> => {
      const token = authToken
      if (!token) {
        throw new Error('Not authenticated')
      }

      const method = options.method || 'GET'
      const isGetRequest = method === 'GET'
      const cacheKey = getCacheKey(endpoint, options)

      if (isGetRequest && useCache) {
        const cached = getCached(cacheKey)
        if (cached !== null) {
          return cached
        }
      }

      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              ...options.headers,
            },
          })

          if (!response.ok) {
            if (response.status === 401) {
              throw new Error('Session expired. Please log in again.')
            }
            if (response.status >= 400 && response.status < 500) {
              const error = await response.json().catch(() => ({ message: 'Request failed' }))
              throw new Error(error.message || 'Request failed')
            }
            if (attempt < retries) {
              const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000)
              await new Promise((resolve) => setTimeout(resolve, delay))
              continue
            }
            const error = await response.json().catch(() => ({ message: 'Request failed' }))
            throw new Error(error.message || 'Request failed')
          }

          const data = await response.json()

          if (isGetRequest && useCache) {
            setCached(cacheKey, data, 30000)
          }

          return data
        } catch (error: any) {
          if (error.message?.includes('Session expired') || error.message?.includes('Not authenticated')) {
            throw error
          }
          if (attempt < retries && (error instanceof TypeError || error.message?.includes('fetch'))) {
            const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000)
            await new Promise((resolve) => setTimeout(resolve, delay))
            continue
          }
          throw error
        }
      }

      throw new Error('Request failed after retries')
    },
    [authToken],
  )

  // Fetch all data from backend
  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!authToken) {
      setCurrentUser(null)
      setExpenses([])
      setGroups([])
      setFriends([])
      setActivities([])
      setInsights([])
      setBudgets([])
      setLoading(false)
      return
    }

    try {
      // Fetch current user profile
      try {
        const profileData = await apiCall('/profile')
        if (profileData.user) {
          setCurrentUser({
            id: profileData.user.id,
            name: profileData.user.name,
            email: profileData.user.email,
            avatar: profileData.user.avatarUrl || undefined,
          })
        }
      } catch (err) {
        console.warn('Failed to fetch profile:', err)
        // Don't fail the whole load if profile fails
      }

      // Fetch preferences (currency)
      try {
        const prefs = await apiCall('/preferences')
        if (prefs.preferences?.currency) {
          setPreferences({ currency: prefs.preferences.currency })
        }
      } catch (err) {
        console.warn('Failed to fetch preferences:', err)
      }

      // Fetch expenses
      const expensesData = await apiCall('/expenses')
      if (expensesData.expenses) {
        setExpenses(expensesData.expenses.map((e: any) => ({
          ...e,
          date: e.date || e.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
        })))
      }

      // Fetch groups
      const groupsData = await apiCall('/groups')
      if (groupsData.groups) {
        setGroups(groupsData.groups.map((g: any) => ({
          id: g.id,
          name: g.name,
          members: g.members || [],
          color: g.color || '#10B981',
          icon: g.icon || '🏠',
          createdAt: g.createdAt || new Date().toISOString().split('T')[0],
        })))
      }

      // Fetch friends
      const friendsData = await apiCall('/friends')
      if (friendsData.friends) {
        setFriends(friendsData.friends.map((f: any) => ({
          id: f.id,
          name: f.name,
          email: f.email,
          avatar: f.avatar || null,
          balance: f.balance || 0,
        })))
      }

      // Fetch activities
      const activitiesData = await apiCall('/activities')
      if (activitiesData.activities) {
        setActivities(activitiesData.activities)
      }

      // Fetch budgets
      const budgetsData = await apiCall('/budgets')
      if (budgetsData.budgets) {
        setBudgets(budgetsData.budgets.map((b: any) => ({
          id: b.id,
          category: b.category,
          limit: b.limit,
          period: b.period,
          startDate: b.startDate || new Date().toISOString().split('T')[0],
          alertThreshold: b.alertThreshold || 80,
        })))
      }

      // Generate insights (optional, can be called separately)
      try {
        const insightsData = await apiCall('/api/generate-insights', {
          method: 'POST',
          body: JSON.stringify({ expenses: expensesData.expenses, friends: friendsData.friends, groups: groupsData.groups }),
        })
        if (insightsData.success && insightsData.data?.insights) {
          setInsights(insightsData.data.insights)
        }
      } catch (err) {
        console.warn('Failed to generate insights:', err)
        // Don't fail the whole load if insights fail
      }
    } catch (err: any) {
      console.error('Failed to fetch data:', err)
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [apiCall, authToken])

  // Load data on mount
  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refreshData = useCallback(async () => {
    // Clear cache before refreshing
    clearCachePattern('/expenses')
    clearCachePattern('/groups')
    clearCachePattern('/friends')
    clearCachePattern('/activities')
    clearCachePattern('/budgets')
    clearCachePattern('/profile')
    await fetchData()
  }, [fetchData])

  const signOut = useCallback(() => {
    clearCachePattern('/expenses')
    clearCachePattern('/groups')
    clearCachePattern('/friends')
    clearCachePattern('/activities')
    clearCachePattern('/budgets')
    clearCachePattern('/profile')
    setAuthToken(null)
    setCurrentUser(null)
    setExpenses([])
    setGroups([])
    setFriends([])
    setActivities([])
    setInsights([])
    setBudgets([])
  }, [setAuthToken])

  const addExpense = useCallback(async (expense: Expense) => {
    // Optimistic update: add expense immediately to UI
    const tempId = `temp-${Date.now()}`
    const optimisticExpense: Expense = {
      ...expense,
      id: tempId,
    }
    setExpenses((prev) => [optimisticExpense, ...prev])

        // Update friend balances optimistically
        if (currentUser) {
          const splits = expense.splits
          splits.forEach((split) => {
            if (split.userId !== currentUser.id && expense.paidBy === currentUser.id) {
              setFriends((prev) =>
                prev.map((friend) => (friend.id === split.userId ? { ...friend, balance: friend.balance + split.amount } : friend)),
              )
            } else if (split.userId === currentUser.id && expense.paidBy !== currentUser.id) {
              setFriends((prev) =>
                prev.map((friend) => (friend.id === expense.paidBy ? { ...friend, balance: friend.balance - split.amount } : friend)),
              )
            }
          })
        }

    try {
      const response = await apiCall('/expenses', {
        method: 'POST',
        body: JSON.stringify({
          description: expense.description,
          amount: expense.amount,
          paidBy: expense.paidBy,
          splitWith: expense.splitWith,
          date: expense.date,
          category: expense.category,
          splitType: expense.splitType,
          splits: expense.splits,
          groupId: expense.groupId || null,
          merchant: expense.merchant,
          tags: expense.tags,
          aiCategorized: expense.aiCategorized || false,
        }),
      })

      if (response.expense) {
        const newExpense = {
          ...response.expense,
          date: response.expense.date || response.expense.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
        }
        // Replace optimistic update with real data
        setExpenses((prev) => prev.map((e) => (e.id === tempId ? newExpense : e)))
        // Clear cache and refresh activities
        clearCachePattern('/activities')
        await refreshData()
      }
    } catch (err: any) {
      console.error('Failed to add expense:', err)
      // Rollback optimistic update on error
      setExpenses((prev) => prev.filter((e) => e.id !== tempId))
      // Rollback friend balance updates
      if (currentUser) {
        const splits = expense.splits
        splits.forEach((split) => {
          if (split.userId !== currentUser.id && expense.paidBy === currentUser.id) {
            setFriends((prev) =>
              prev.map((friend) => (friend.id === split.userId ? { ...friend, balance: friend.balance - split.amount } : friend)),
            )
          } else if (split.userId === currentUser.id && expense.paidBy !== currentUser.id) {
            setFriends((prev) =>
              prev.map((friend) => (friend.id === expense.paidBy ? { ...friend, balance: friend.balance + split.amount } : friend)),
            )
          }
        })
      }
      throw err
    }
  }, [currentUser, refreshData])

  const addGroup = useCallback(async (group: Group) => {
    // Optimistic update
    const tempId = `temp-group-${Date.now()}`
    const optimisticGroup: Group = {
      ...group,
      id: tempId,
    }
    setGroups((prev) => [...prev, optimisticGroup])

    try {
      const response = await apiCall('/groups', {
        method: 'POST',
        body: JSON.stringify({
          name: group.name,
          color: group.color,
          icon: group.icon,
          members: group.members || [],
        }),
      })

      if (response.group) {
        const newGroup = {
          id: response.group.id,
          name: response.group.name,
          members: response.group.members || [],
          color: response.group.color || '#10B981',
          icon: response.group.icon || '🏠',
          createdAt: response.group.createdAt || new Date().toISOString().split('T')[0],
        }
        // Replace optimistic update with real data
        setGroups((prev) => prev.map((g) => (g.id === tempId ? newGroup : g)))
        // Clear cache and refresh to get activities
        clearCachePattern('/activities')
        await refreshData()
      }
    } catch (err: any) {
      console.error('Failed to add group:', err)
      // Rollback optimistic update
      setGroups((prev) => prev.filter((g) => g.id !== tempId))
      throw err
    }
  }, [refreshData])

  const addFriend = useCallback(async (friend: Friend) => {
    // Optimistic update
    const tempId = `temp-friend-${Date.now()}`
    const optimisticFriend: Friend = {
      ...friend,
      id: tempId,
    }
    setFriends((prev) => [...prev, optimisticFriend])

    try {
      const response = await apiCall('/friends', {
        method: 'POST',
        body: JSON.stringify({
          name: friend.name,
          email: friend.email,
          avatar: friend.avatar,
        }),
      })

      if (response.friend) {
        const newFriend = {
          id: response.friend.id,
          name: response.friend.name,
          email: response.friend.email,
          avatar: response.friend.avatar || null,
          balance: response.friend.balance || 0,
        }
        // Replace optimistic update with real data
        setFriends((prev) => prev.map((f) => (f.id === tempId ? newFriend : f)))
        // Clear cache and refresh to get activities
        clearCachePattern('/activities')
        await refreshData()
      }
    } catch (err: any) {
      console.error('Failed to add friend:', err)
      // Rollback optimistic update
      setFriends((prev) => prev.filter((f) => f.id !== tempId))
      throw err
    }
  }, [refreshData])

  const addActivity = useCallback(async (activity: Activity) => {
    try {
      const response = await apiCall('/activities', {
        method: 'POST',
        body: JSON.stringify({
          type: activity.type,
          description: activity.description,
          amount: activity.amount,
          date: activity.date,
        }),
      })

      if (response.activity) {
        setActivities((prev) => [response.activity, ...prev])
      }
    } catch (err: any) {
      console.error('Failed to add activity:', err)
      throw err
    }
  }, [])

  const updateFriendBalance = useCallback(async (friendId: string, amount: number) => {
    setFriends((prev) =>
      prev.map((friend) => (friend.id === friendId ? { ...friend, balance: friend.balance + amount } : friend)),
    )
  }, [])

  const settleUp = useCallback(async (friendId: string) => {
    // Optimistic update: store previous balance for rollback
    const friend = friends.find((f) => f.id === friendId)
    const previousBalance = friend?.balance || 0
    if (friend) {
      setFriends((prev) => prev.map((friend) => (friend.id === friendId ? { ...friend, balance: 0 } : friend)))
    }

    try {
      await apiCall(`/friends/${friendId}/settle`, {
        method: 'POST',
      }, 3, false) // Don't cache POST requests
      // Clear cache and refresh to get activities
      clearCachePattern('/activities')
      await refreshData()
    } catch (err: any) {
      console.error('Failed to settle up:', err)
      // Rollback optimistic update
      if (friend) {
        setFriends((prev) => prev.map((f) => (f.id === friendId ? { ...f, balance: previousBalance } : f)))
      }
      throw err
    }
  }, [friends, refreshData])

  const getTotalBalance = useCallback(() => {
    return friends.reduce((acc, friend) => acc + friend.balance, 0)
  }, [friends])

  const getOwedToYou = useCallback(() => {
    return friends.filter((friend) => friend.balance > 0).reduce((acc, friend) => acc + friend.balance, 0)
  }, [friends])

  const getYouOwe = useCallback(() => {
    return Math.abs(friends.filter((friend) => friend.balance < 0).reduce((acc, friend) => acc + friend.balance, 0))
  }, [friends])

  const getSpendingByCategory = useCallback(
    (category: ExpenseCategory, period: "weekly" | "monthly" | "yearly"): number => {
      const now = new Date()
      let startDate: Date

      switch (period) {
        case "weekly":
          startDate = new Date(now)
          startDate.setDate(now.getDate() - 7)
          break
        case "monthly":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        case "yearly":
          startDate = new Date(now.getFullYear(), 0, 1)
          break
      }

      return expenses
        .filter((expense) => {
          const expenseDate = new Date(expense.date)
          return expense.category === category && expenseDate >= startDate && expenseDate <= now
        })
        .reduce((total, expense) => {
          const userSplit = expense.splits.find((s) => s.userId === currentUser?.id)
          return total + (userSplit?.amount || 0)
        }, 0)
    },
    [expenses],
  )

  const getBudgetProgress = useCallback(
    (budgetId: string): BudgetProgress | null => {
      const budget = budgets.find((b) => b.id === budgetId)
      if (!budget) return null

      const spent = getSpendingByCategory(budget.category, budget.period)
      const remaining = Math.max(0, budget.limit - spent)
      const percentUsed = (spent / budget.limit) * 100

      return {
        budget,
        spent,
        remaining,
        percentUsed,
        isOverBudget: spent > budget.limit,
        isNearLimit: percentUsed >= budget.alertThreshold && percentUsed < 100,
      }
    },
    [budgets, getSpendingByCategory],
  )

  const getAllBudgetProgress = useCallback((): BudgetProgress[] => {
    return budgets.map((budget) => getBudgetProgress(budget.id)!).filter(Boolean)
  }, [budgets, getBudgetProgress])

  const addBudget = useCallback(async (budget: Budget) => {
    // Optimistic update
    const tempId = `temp-budget-${Date.now()}`
    const optimisticBudget: Budget = {
      ...budget,
      id: tempId,
    }
    setBudgets((prev) => [...prev, optimisticBudget])

    try {
      const response = await apiCall('/budgets', {
        method: 'POST',
        body: JSON.stringify({
          category: budget.category,
          limit: budget.limit,
          period: budget.period,
          startDate: budget.startDate,
          alertThreshold: budget.alertThreshold,
        }),
      })

      if (response.budget) {
        const newBudget = {
          id: response.budget.id,
          category: response.budget.category,
          limit: response.budget.limit,
          period: response.budget.period,
          startDate: response.budget.startDate,
          alertThreshold: response.budget.alertThreshold,
        }
        // Replace optimistic update with real data
        setBudgets((prev) => prev.map((b) => (b.id === tempId ? newBudget : b)))
      }
    } catch (err: any) {
      console.error('Failed to add budget:', err)
      // Rollback optimistic update
      setBudgets((prev) => prev.filter((b) => b.id !== tempId))
      throw err
    }
  }, [])

  const updateBudget = useCallback(async (id: string, updates: Partial<Budget>) => {
    // Optimistic update: store previous state for rollback
    const previousBudget = budgets.find((b) => b.id === id)
    if (previousBudget) {
      setBudgets((prev) => prev.map((budget) => (budget.id === id ? { ...budget, ...updates } : budget)))
    }

    try {
      const response = await apiCall(`/budgets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      })

      if (response.budget) {
        setBudgets((prev) => prev.map((budget) => (budget.id === id ? { ...budget, ...response.budget } : budget)))
      }
    } catch (err: any) {
      console.error('Failed to update budget:', err)
      // Rollback optimistic update
      if (previousBudget) {
        setBudgets((prev) => prev.map((budget) => (budget.id === id ? previousBudget : budget)))
      }
      throw err
    }
  }, [budgets])

  const deleteBudget = useCallback(async (id: string) => {
    // Optimistic update: store deleted item for rollback
    const deletedBudget = budgets.find((b) => b.id === id)
    setBudgets((prev) => prev.filter((budget) => budget.id !== id))

    try {
      await apiCall(`/budgets/${id}`, {
        method: 'DELETE',
      })
    } catch (err: any) {
      console.error('Failed to delete budget:', err)
      // Rollback optimistic update
      if (deletedBudget) {
        setBudgets((prev) => [...prev, deletedBudget])
      }
      throw err
    }
  }, [budgets])

  return (
    <ExpenseContext.Provider
      value={{
        currentUser,
        expenses,
        groups,
        friends,
        activities,
        insights,
        budgets,
        loading,
        error,
        refreshData,
        addExpense,
        addGroup,
        addFriend,
        addActivity,
        updateFriendBalance,
        settleUp,
        getTotalBalance,
        getOwedToYou,
        getYouOwe,
        addBudget,
        updateBudget,
        deleteBudget,
        getBudgetProgress,
        getAllBudgetProgress,
        getSpendingByCategory,
        authToken,
        setAuthToken,
        signOut,
        preferences,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  )
}

export function useExpenses() {
  const context = useContext(ExpenseContext)
  if (context === undefined) {
    throw new Error("useExpenses must be used within an ExpenseProvider")
  }
  return context
}
