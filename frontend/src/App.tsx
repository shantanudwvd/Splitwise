import React, { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'

import type {
  Expense,
  Participant,
  Settlement,
  User,
  Preferences,
  Receipt,
  ReceiptItem,
  SplitRuleSuggestion,
  GroupInsights,
  SuspiciousExpense,
  Group,
} from './types'
import { buildSettlements, computeLedger, computeTotals, formatCurrency } from './utils/finance'
import { AuthPage } from './page-components/AuthPage'
import { DashboardPage } from './page-components/DashboardPage'
import { PeoplePage } from './page-components/PeoplePage'
import { ExpensesPage } from './page-components/ExpensesPage'
import { ProtectedLayout } from './layout/ProtectedLayout'
import { ProfilePage } from './page-components/ProfilePage'
import { BudgetsPage } from './page-components/BudgetsPage'
import { InsightsPage } from './page-components/InsightsPage'
import { ActivityPage } from './page-components/ActivityPage'
import { AddExpensePage } from './page-components/AddExpensePage'
import { GroupsDetailPage } from './page-components/GroupsDetailPage'
import { GroupsPage } from './page-components/GroupsPage'
import { FriendsPage } from './page-components/FriendsPage'
import { SettingsPage } from './page-components/SettingsPage'
import { toast } from './components/ui/use-toast'
import { Toaster } from './components/ui/toaster'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

function App() {
  const [authToken, setAuthToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem('splitwise-token')
  })
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light'
    const stored = window.localStorage.getItem('splitwise-theme')
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [preferences, setPreferences] = useState<Preferences>({
    currency: 'USD',
    autoIncludePayer: true,
    showSettlements: true,
    notificationsEnabled: true,
    notifyGroupAdds: true,
    notifyExpenseChanges: true,
    notifyNews: false,
    allowSuggestions: true,
    timezone: 'UTC',
    language: 'en',
  })
  const [sessionReady, setSessionReady] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [dataLoading, setDataLoading] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [nameInput, setNameInput] = useState('')
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    payerId: '',
    participants: [] as string[],
    category: '',
    date: '',
  })
  const [groups, setGroups] = useState<Group[]>([])
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [parseLoading, setParseLoading] = useState(false)
  const [receiptLoading, setReceiptLoading] = useState(false)
  const notify = useCallback(
    (message: string) => {
      if (!preferences.notificationsEnabled) return
      setNote(message)
      toast({ description: message })
    },
    [preferences.notificationsEnabled],
  )
  const formatAmount = useCallback(
    (value: number) => formatCurrency(value, preferences.currency),
    [preferences.currency],
  )

  const ledger = useMemo(
    () => computeLedger(participants, expenses),
    [participants, expenses],
  )
  const totals = useMemo(
    () => computeTotals(participants, expenses),
    [participants, expenses],
  )
  const settlements = useMemo(
    () => buildSettlements(ledger, participants),
    [ledger, participants],
  )
  const totalTracked = useMemo(
    () => expenses.reduce((sum, expense) => sum + expense.amount, 0),
    [expenses],
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (authToken) {
      window.localStorage.setItem('splitwise-token', authToken)
    } else {
      window.localStorage.removeItem('splitwise-token')
    }
  }, [authToken])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('splitwise-theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  useEffect(() => {
    if (!currentUser) return
    if (typeof window === 'undefined') return
    const saved = window.localStorage.getItem(`splitwise-prefs-${currentUser.id}`)
    if (saved) {
      try {
        setPreferences((prev) => ({ ...prev, ...JSON.parse(saved) }))
      } catch {
        // ignore malformed
      }
    }
  }, [currentUser])

  useEffect(() => {
    if (!currentUser) return
    if (typeof window === 'undefined') return
    window.localStorage.setItem(
      `splitwise-prefs-${currentUser.id}`,
      JSON.stringify(preferences),
    )
  }, [preferences, currentUser])

  const fetchJSON = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      }
      const res = await fetch(`${API_URL}${path}`, { ...options, headers })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const message =
          (data && (data.message || data.error)) || `Request failed (${res.status})`
        throw new Error(message)
      }
      return data
    },
    [authToken],
  )

  const loadGroups = useCallback(async () => {
    try {
      const response = await fetchJSON('/groups')
      const list = (response.groups as Group[]) ?? []
      setGroups(list)
      setActiveGroupId((prev) => {
        if (prev && list.some((g) => g.id === prev)) {
          return prev
        }
        return list[0]?.id ?? null
      })
    } catch (error) {
      notify((error as Error).message)
    }
  }, [fetchJSON, notify])

  const loadPreferences = useCallback(async () => {
    try {
      const response = await fetchJSON('/preferences')
      if (response.preferences) {
        setPreferences((prev) => ({ ...prev, ...(response.preferences as Preferences) }))
      }
    } catch (error) {
      notify((error as Error).message)
    }
  }, [fetchJSON, notify])

  const savePreferences = useCallback(
    async (next: Preferences) => {
      try {
        setPreferences(next)
        await fetchJSON('/preferences', {
          method: 'PUT',
          body: JSON.stringify(next),
        })
        notify('Preferences saved.')
      } catch (error) {
        notify((error as Error).message)
      }
    },
    [fetchJSON, notify],
  )

  const saveProfile = useCallback(
    async (updates: Partial<User>) => {
      if (!currentUser) return
      try {
        const response = await fetchJSON('/profile', {
          method: 'PUT',
          body: JSON.stringify(updates),
        })
        if (response.user) {
          setCurrentUser(response.user as User)
        }
        notify('Profile saved.')
      } catch (error) {
        notify((error as Error).message)
      }
    },
    [fetchJSON, notify, currentUser],
  )

  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!authToken) throw new Error('Unauthorized')
      const formData = new FormData()
      formData.append('avatar', file)
      const res = await fetch(`${API_URL}/profile/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: formData,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const message = (data && (data.message || data.error)) || `Request failed (${res.status})`
        throw new Error(message)
      }
      if (data.user) {
        setCurrentUser(data.user as User)
      }
    },
    [authToken],
  )

  const createGroup = useCallback(
    async (name: string) => {
      const trimmed = name.trim()
      if (!trimmed) {
        notify('Add a group name.')
        return null
      }
      try {
        const response = await fetchJSON('/groups', {
          method: 'POST',
          body: JSON.stringify({ name: trimmed }),
        })
        const group = response.group as Group
        setGroups((prev) => [group, ...prev])
        setActiveGroupId(group.id)
        notify(`Created group "${group.name}".`)
        return group
      } catch (error) {
        notify((error as Error).message)
        return null
      }
    },
    [fetchJSON, notify],
  )

  const createInvite = useCallback(
    async (groupId: string) => {
      try {
        const response = await fetchJSON(`/groups/${groupId}/invitations`, { method: 'POST' })
        return response.invite as { code: string; expiresAt: string }
      } catch (error) {
        notify((error as Error).message)
        return null
      }
    },
    [fetchJSON, notify],
  )

  const inviteByEmail = useCallback(
    async (groupId: string, email: string) => {
      try {
        const response = await fetchJSON(`/groups/${groupId}/invitations/email`, {
          method: 'POST',
          body: JSON.stringify({ email }),
        })
        return response.invitation as {
          id: string
          email: string
          code: string
          status: string
          expiresAt: string
        }
      } catch (error) {
        notify((error as Error).message)
        return null
      }
    },
    [fetchJSON, notify],
  )

  const acceptInvite = useCallback(
    async (code: string) => {
      try {
        const response = await fetchJSON('/groups/invitations/accept', {
          method: 'POST',
          body: JSON.stringify({ code }),
        })
        const group = response.group as Group
        setGroups((prev) => {
          if (prev.some((g) => g.id === group.id)) return prev
          return [group, ...prev]
        })
        setActiveGroupId(group.id)
        notify(`Joined group "${group.name}".`)
        return group
      } catch (error) {
        notify((error as Error).message)
        return null
      }
    },
    [fetchJSON, notify],
  )

  useEffect(() => {
    const init = async () => {
      if (!authToken) {
        setSessionReady(true)
        setCurrentUser(null)
        return
      }
      try {
        const { user } = await fetchJSON('/auth/me')
        setCurrentUser(user)
      } catch (error) {
        notify((error as Error).message)
        setAuthToken(null)
        setCurrentUser(null)
      } finally {
        setSessionReady(true)
      }
    }
    init()
  }, [authToken, fetchJSON])

  useEffect(() => {
    if (!authToken || !currentUser) return
    loadGroups()
    loadPreferences()
  }, [authToken, currentUser, loadGroups, loadPreferences])

  useEffect(() => {
    if (!authToken || !currentUser) return
    const loadData = async () => {
      setDataLoading(true)
      try {
        const groupQuery = activeGroupId ? `?groupId=${activeGroupId}` : '?groupId=default'
        const [participantsRes, expensesRes] = await Promise.all([
          fetchJSON(`/participants${groupQuery}`),
          fetchJSON(`/expenses${groupQuery}`),
        ])
        setParticipants(participantsRes.participants ?? [])
        setExpenses(expensesRes.expenses ?? [])
        setExpenseForm((prev) => ({
          ...prev,
          payerId: participantsRes.participants?.[0]?.id ?? prev.payerId,
          participants: [],
        }))
      } catch (error) {
        notify((error as Error).message)
      } finally {
        setDataLoading(false)
      }
    }
    loadData()
  }, [authToken, currentUser, fetchJSON, activeGroupId, notify])

  useEffect(() => {
    if (!expenseForm.payerId && participants.length) {
      setExpenseForm((prev) => ({ ...prev, payerId: participants[0].id }))
    }
  }, [participants, expenseForm.payerId])

  const getName = (id: string) =>
    participants.find((person) => person.id === id)?.name ?? 'Someone'

  const authenticate = async () => {
    const email = authForm.email.trim().toLowerCase()
    const password = authForm.password.trim()

    if (!email || !password) {
      notify('Add an email and password.')
      return null
    }

    if (authMode === 'signup' && !authForm.name.trim()) {
      notify('Add your name.')
      return null
    }

    const endpoint = authMode === 'signup' ? '/auth/signup' : '/auth/login'
    const body =
      authMode === 'signup'
        ? { name: authForm.name.trim(), email, password }
        : { email, password }

    try {
      const { token, user } = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.message || 'Auth failed.')
        return data
      })
      return { token, user }
    } catch (error) {
      notify((error as Error).message)
      return null
    }
  }

  const handleSignOut = () => {
    setAuthToken(null)
    setCurrentUser(null)
    setParticipants([])
    setExpenses([])
    setGroups([])
    setActiveGroupId(null)
    notify('Signed out.')
  }

  const handleAddParticipant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!currentUser) {
      notify('Sign in to add people.')
      return
    }
    const trimmed = nameInput.trim()
    if (!trimmed) {
      notify('Add a name before saving.')
      return
    }
    if (participants.some((person) => person.name.toLowerCase() === trimmed.toLowerCase())) {
      notify('That name is already in the group.')
      return
    }

    fetchJSON('/participants', {
      method: 'POST',
      body: JSON.stringify({ name: trimmed, groupId: activeGroupId }),
    })
      .then(({ participant }) => {
        setParticipants((prev) => [...prev, participant])
        setNameInput('')
        notify(`Added ${trimmed}.`)
      })
      .catch((error) => notify((error as Error).message))
  }

  const toggleParticipant = (id: string) => {
    setExpenseForm((prev) => {
      const exists = prev.participants.includes(id)
      const updated = exists
        ? prev.participants.filter((personId) => personId !== id)
        : [...prev.participants, id]
      return { ...prev, participants: updated }
    })
  }

  const handleAddExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!currentUser) {
      notify('Sign in to log expenses.')
      return
    }
    const description = expenseForm.description.trim()
    const amount = Number(expenseForm.amount)

    if (!description) {
      notify('Add a short description.')
      return
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      notify('Amount must be greater than zero.')
      return
    }

    if (!expenseForm.payerId) {
      notify('Choose who paid.')
      return
    }

    const baseParticipants = preferences.autoIncludePayer
      ? [...expenseForm.participants, expenseForm.payerId]
      : [...expenseForm.participants]
    const involved = Array.from(new Set(baseParticipants))

    if (!involved.length) {
      notify('Choose at least one person to split with.')
      return
    }

    const newExpense: Omit<Expense, 'id'> = {
      description,
      amount: Math.round(amount * 100) / 100,
      payerId: expenseForm.payerId,
      participants: involved,
      category: expenseForm.category?.trim() || undefined,
      createdAt: expenseForm.date ? new Date(expenseForm.date).toISOString() : new Date().toISOString(),
      groupId: activeGroupId,
    }

    fetchJSON('/expenses', {
      method: 'POST',
      body: JSON.stringify(newExpense),
    })
      .then(({ expense }) => {
        setExpenses((prev) => [...prev, expense])
        setExpenseForm((prev) => ({
          description: '',
          amount: '',
          payerId: prev.payerId,
          participants: [],
          category: '',
          date: '',
        }))
        notify('Expense saved.')
      })
      .catch((error) => notify((error as Error).message))
  }

  const deleteExpense = (id: string) => {
    if (!currentUser) {
      notify('Sign in to manage expenses.')
      return
    }
    fetchJSON(`/expenses/${id}`, { method: 'DELETE' })
      .then(() => {
        setExpenses((prev) => prev.filter((expense) => expense.id !== id))
        notify('Removed an expense.')
      })
      .catch((error) => notify((error as Error).message))
  }

  const resetAll = () => {
    if (!currentUser) {
      notify('Sign in to reset your data.')
      return
    }
    fetchJSON('/reset', { method: 'DELETE' })
      .then(() => {
        setParticipants([])
        setExpenses([])
        setExpenseForm({ description: '', amount: '', payerId: '', participants: [], category: '', date: '' })
        notify('Cleared everything for this account. Start fresh.')
      })
      .catch((error) => notify((error as Error).message))
  }

  if (!sessionReady) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="hero__eyebrow">Loading</p>
          <h1>Preparing your workspace…</h1>
          <p className="hero__lede">We’re checking your session and connecting to the API.</p>
        </div>
      </div>
    )
  }

  const parseNaturalExpense = async (input: string) => {
    if (!input.trim()) {
      notify('Add a sentence to parse.')
      return null
    }
    setParseLoading(true)
    try {
      const response = await fetchJSON('/expenses/parse-natural', {
        method: 'POST',
        body: JSON.stringify({ input, groupId: activeGroupId }),
      })
      if (!response.success) {
        notify(response.errorMessage || 'Could not parse that description.')
        return null
      }
      if (response.parsedExpense?.currency && response.parsedExpense.currency !== preferences.currency) {
        setPreferences((prev) => ({ ...prev, currency: response.parsedExpense.currency }))
      }
      notify('Parsed expense from description.')
      return response as ParseNaturalResult
    } catch (error) {
      notify((error as Error).message)
      return null
    } finally {
      setParseLoading(false)
    }
  }

  const parseReceipt = async (file: File) => {
    setReceiptLoading(true)
    try {
      const formData = new FormData()
      formData.append('receipt', file)
      const res = await fetch(`${API_URL}/receipts/parse`, {
        method: 'POST',
        headers: {
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        notify(data.errorMessage || 'Failed to parse receipt.')
        return null
      }
      notify('Parsed receipt successfully.')
      return data.receipt as Receipt
    } catch (error) {
      notify((error as Error).message)
      return null
    } finally {
      setReceiptLoading(false)
    }
  }

  const createExpensesFromReceipt = async (items: Array<ReceiptItem & { participants: string[] }>) => {
    try {
      const response = await fetchJSON('/expenses/from-receipt', {
        method: 'POST',
        body: JSON.stringify({ items, groupId: activeGroupId }),
      })
      notify('Created expenses from receipt.')
      return response.expenses as Expense[]
    } catch (error) {
      notify((error as Error).message)
      return []
    }
  }

  const fetchRuleSuggestions = async (groupId: string | null = null) => {
    try {
      const id = groupId || 'default'
      const response = await fetchJSON(`/groups/${id}/split-rule-suggestions`)
      return (response.rules ?? []) as SplitRuleSuggestion[]
    } catch (error) {
      notify((error as Error).message)
      return []
    }
  }

  const fetchGroupInsights = async (
    groupId: string | null = null,
    range?: { startDate?: string; endDate?: string },
  ) => {
    const params = new URLSearchParams()
    if (range?.startDate) params.append('startDate', range.startDate)
    if (range?.endDate) params.append('endDate', range.endDate)
    const qs = params.toString()
    try {
      const id = groupId || 'default'
      const response = await fetchJSON(`/groups/${id}/insights${qs ? `?${qs}` : ''}`)
      return {
        insights: response.insights as GroupInsights,
        summary: response.summary as string,
      }
    } catch (error) {
      notify((error as Error).message)
      return { insights: null, summary: null }
    }
  }

  const fetchSuspiciousExpenses = async (groupId: string | null = null, daysBack?: number) => {
    const params = new URLSearchParams()
    if (daysBack) params.append('daysBack', daysBack.toString())
    const qs = params.toString()
    try {
      const id = groupId || 'default'
      const response = await fetchJSON(`/groups/${id}/suspicious-expenses${qs ? `?${qs}` : ''}`)
      return (response.flags ?? []) as SuspiciousExpense[]
    } catch (error) {
      notify((error as Error).message)
      return []
    }
  }

  return (
    <BrowserRouter>
      <Toaster />
      <AppRoutes
        note={note}
        setNote={notify}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authForm={authForm}
        setAuthForm={setAuthForm}
        currentUser={currentUser}
        authenticate={authenticate}
        setAuthToken={setAuthToken}
        setCurrentUser={setCurrentUser}
        preferences={preferences}
        setPreferences={setPreferences}
        formatAmount={formatAmount}
        resetAll={resetAll}
        participants={participants}
        expenses={expenses}
        totals={totals}
        totalTracked={totalTracked}
        ledger={ledger}
        settlements={settlements}
        dataLoading={dataLoading}
        nameInput={nameInput}
        setNameInput={setNameInput}
        expenseForm={expenseForm}
        setExpenseForm={setExpenseForm}
        handleAddParticipant={handleAddParticipant}
        toggleParticipant={toggleParticipant}
        handleAddExpense={handleAddExpense}
        deleteExpense={deleteExpense}
        handleSignOut={handleSignOut}
        getName={getName}
        onParseNatural={parseNaturalExpense}
        parseLoading={parseLoading}
        onParseReceipt={parseReceipt}
        receiptLoading={receiptLoading}
        onCreateExpensesFromReceipt={createExpensesFromReceipt}
        fetchSuspiciousExpenses={fetchSuspiciousExpenses}
        fetchRuleSuggestions={fetchRuleSuggestions}
        fetchGroupInsights={fetchGroupInsights}
        groups={groups}
        activeGroupId={activeGroupId}
        setActiveGroupId={setActiveGroupId}
        createGroup={createGroup}
        createInvite={createInvite}
  inviteByEmail={inviteByEmail}
        acceptInvite={acceptInvite}
        savePreferences={savePreferences}
        saveProfile={saveProfile}
        uploadAvatar={uploadAvatar}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    </BrowserRouter>
  )
}

type AppRoutesProps = {
  note: string
  setNote: (value: string) => void
  authMode: 'signin' | 'signup'
  setAuthMode: (mode: 'signin' | 'signup') => void
  authForm: { name: string; email: string; password: string }
  setAuthForm: React.Dispatch<
    React.SetStateAction<{ name: string; email: string; password: string }>
  >
  currentUser: User | null
  authenticate: (inviteCode?: string) => Promise<{ token: string; user: User; joinedGroups?: Group[] } | null>
  setAuthToken: (token: string | null) => void
  setCurrentUser: (user: User | null) => void
  preferences: Preferences
  setPreferences: React.Dispatch<React.SetStateAction<Preferences>>
  formatAmount: (value: number) => string
  resetAll: () => void
  participants: Participant[]
  expenses: Expense[]
  totals: ReturnType<typeof computeTotals>
  totalTracked: number
  ledger: Record<string, number>
  settlements: Settlement[]
  dataLoading: boolean
  nameInput: string
  setNameInput: React.Dispatch<React.SetStateAction<string>>
  expenseForm: {
    description: string
    amount: string
    payerId: string
    participants: string[]
    category: string
    date: string
  }
  setExpenseForm: React.Dispatch<
    React.SetStateAction<{
      description: string
      amount: string
      payerId: string
      participants: string[]
      category: string
      date: string
    }>
  >
  handleAddParticipant: (event: FormEvent<HTMLFormElement>) => void
  toggleParticipant: (id: string) => void
  handleAddExpense: (event: FormEvent<HTMLFormElement>) => void
  deleteExpense: (id: string) => void
  handleSignOut: () => void
  getName: (id: string) => string
  onParseNatural: (input: string) => Promise<ParseNaturalResult | null>
  parseLoading: boolean
  onParseReceipt: (file: File) => Promise<Receipt | null>
  receiptLoading: boolean
  onCreateExpensesFromReceipt: (
    items: Array<ReceiptItem & { participants: string[] }>,
  ) => Promise<Expense[]>
  fetchRuleSuggestions: (groupId?: string | null) => Promise<SplitRuleSuggestion[]>
  fetchGroupInsights: (groupId?: string | null, range?: { startDate?: string; endDate?: string }) => Promise<{
    insights: GroupInsights | null
    summary: string | null
  }>
  fetchSuspiciousExpenses: (
    groupId?: string | null,
    daysBack?: number,
  ) => Promise<SuspiciousExpense[]>
  groups: Group[]
  activeGroupId: string | null
  setActiveGroupId: (value: string | null) => void
  createGroup: (name: string) => Promise<Group | null>
  createInvite: (groupId: string) => Promise<{ code: string; expiresAt: string } | null>
  inviteByEmail: (groupId: string, email: string) => Promise<{
    id: string
    email: string
    code: string
    status: string
    expiresAt: string
  } | null>
  acceptInvite: (code: string) => Promise<Group | null>
  savePreferences: (prefs: Preferences) => Promise<void>
  saveProfile: (updates: Partial<User>) => Promise<void>
  uploadAvatar: (file: File) => Promise<void>
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

type ParseNaturalResult = {
  success: boolean
  errorMessage?: string
  parsedExpense?: {
    description?: string
    amount?: number
    currency?: string
    payerId?: string
    participantIds?: string[]
    category?: string
    categoryConfidence?: number
    splitType?: string
  }
  resolvedParticipants?: { id: string; name: string }[]
  unresolvedParticipants?: string[]
}

const AppRoutes = ({
  note,
  setNote,
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  currentUser,
  authenticate,
  setAuthToken,
  setCurrentUser,
  preferences,
  setPreferences,
  formatAmount,
  resetAll,
  participants,
  expenses,
  totals,
  totalTracked,
  ledger,
  settlements,
  dataLoading,
  nameInput: _nameInput,
  setNameInput: _setNameInput,
  expenseForm,
  setExpenseForm,
  handleAddParticipant: _handleAddParticipant,
  toggleParticipant,
  handleAddExpense,
  deleteExpense,
  handleSignOut,
  getName,
  onParseNatural,
  parseLoading,
  onParseReceipt,
  receiptLoading,
  onCreateExpensesFromReceipt,
  fetchRuleSuggestions,
  fetchGroupInsights,
  fetchSuspiciousExpenses,
  groups,
  activeGroupId,
  setActiveGroupId,
  createGroup,
  createInvite,
  inviteByEmail,
  acceptInvite,
  savePreferences,
  saveProfile,
  uploadAvatar,
  theme,
  toggleTheme,
}: AppRoutesProps) => {
  const location = useLocation()
  const navigate = useNavigate()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  const onAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = await authenticate()
    if (!result) return
    setAuthToken(result.token)
    setCurrentUser(result.user)
    setAuthForm({ name: '', email: '', password: '' })
    setNote(authMode === 'signup' ? 'Account created. Welcome!' : `Signed in as ${result.user.email}.`)
    navigate(from === '/login' ? '/' : from, { replace: true })
  }

  const onSignOut = () => {
    handleSignOut()
    navigate('/login', { replace: true })
  }

  const RequireAuth = ({ children }: { children: React.ReactElement }) => {
    if (!currentUser) {
      return <Navigate to="/login" state={{ from: location }} replace />
    }
    return children
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <AuthPage
              authMode={authMode}
              setAuthMode={setAuthMode}
              authForm={authForm}
              setAuthForm={setAuthForm}
              onAuthSubmit={onAuthSubmit}
              note={note}
            />
          )
        }
      />

      <Route
        element={
          <RequireAuth>
            <ProtectedLayout
              currentUser={currentUser}
              onSignOut={onSignOut}
              groups={groups}
              activeGroupId={activeGroupId}
              onGroupChange={setActiveGroupId}
              theme={theme}
              onToggleTheme={toggleTheme}
            />
          </RequireAuth>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/budgets" element={<BudgetsPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/add-expense" element={<AddExpensePage />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/:id" element={<GroupsDetailPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route
          path="/people"
          element={
            <PeoplePage
              participants={participants}
              groups={groups}
              activeGroupId={activeGroupId}
              onGroupChange={setActiveGroupId}
              onCreateGroup={createGroup}
              onCreateInvite={createInvite}
              onInviteByEmail={inviteByEmail}
              onAcceptInvite={acceptInvite}
              notify={setNote}
            />
          }
        />
        <Route
          path="/expenses"
          element={
            <ExpensesPage
              participants={participants}
              expenseForm={expenseForm}
              setExpenseForm={setExpenseForm}
              toggleParticipant={toggleParticipant}
              handleAddExpense={handleAddExpense}
              expenses={expenses}
              deleteExpense={deleteExpense}
              getName={getName}
              formatAmount={formatAmount}
              autoIncludePayer={preferences.autoIncludePayer}
              onParseReceipt={onParseReceipt}
              receiptLoading={receiptLoading}
              onCreateExpensesFromReceipt={onCreateExpensesFromReceipt}
              onParseNatural={onParseNatural}
              parseLoading={parseLoading}
              notify={setNote}
              fetchRuleSuggestions={fetchRuleSuggestions}
              fetchSuspiciousExpenses={fetchSuspiciousExpenses}
              activeGroupId={activeGroupId}
            />
          }
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/profile"
          element={
            <ProfilePage
              currentUser={currentUser}
              preferences={preferences}
              setPreferences={setPreferences}
              onSavePreferences={savePreferences}
              onSaveProfile={saveProfile}
              onUploadAvatar={uploadAvatar}
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
