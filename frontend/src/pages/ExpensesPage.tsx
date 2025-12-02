import React, { type FormEvent } from 'react'
import type { Expense, Participant, ReceiptItem, Receipt, SplitRuleSuggestion, SuspiciousExpense } from '../types'
import { formatDate } from '../utils/finance'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert'

type Props = {
  participants: Participant[]
  expenseForm: { description: string; amount: string; payerId: string; participants: string[] }
  setExpenseForm: React.Dispatch<
    React.SetStateAction<{
      description: string
      amount: string
      payerId: string
      participants: string[]
    }>
  >
  toggleParticipant: (id: string) => void
  handleAddExpense: (event: FormEvent<HTMLFormElement>) => void
  expenses: Expense[]
  deleteExpense: (id: string) => void
  getName: (id: string) => string
  formatAmount: (value: number) => string
  autoIncludePayer: boolean
  onParseNatural: (input: string) => Promise<ParseResult | null>
  parseLoading: boolean
  notify: (message: string) => void
  onParseReceipt: (file: File) => Promise<Receipt | null>
  receiptLoading: boolean
  onCreateExpensesFromReceipt: (
    items: Array<ReceiptItem & { participants: string[] }>,
  ) => Promise<Expense[]>
  fetchRuleSuggestions: (groupId?: string | null) => Promise<SplitRuleSuggestion[]>
  fetchSuspiciousExpenses: (groupId?: string | null, daysBack?: number) => Promise<SuspiciousExpense[]>
}

type ParseResult = {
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
  unresolvedParticipants?: string[]
  success: boolean
}

export const ExpensesPage = ({
  participants,
  expenseForm,
  setExpenseForm,
  toggleParticipant,
  handleAddExpense,
  expenses,
  deleteExpense,
  getName,
  formatAmount,
  autoIncludePayer,
  onParseNatural,
  parseLoading,
  notify,
  onParseReceipt,
  receiptLoading,
  onCreateExpensesFromReceipt,
  fetchRuleSuggestions,
  fetchSuspiciousExpenses,
}: Props) => {
  const [naturalInput, setNaturalInput] = React.useState('')
  const [receipt, setReceipt] = React.useState<{ items: (ReceiptItem & { participants: string[] })[] } | null>(null)
  const [suggestions, setSuggestions] = React.useState<SplitRuleSuggestion[]>([])
  const [flags, setFlags] = React.useState<SuspiciousExpense[]>([])
  const [checking, setChecking] = React.useState(false)
  const [tab, setTab] = React.useState<'capture' | 'quality'>('capture')

  React.useEffect(() => {
    fetchRuleSuggestions()
      .then(setSuggestions)
      .catch(() => {})
  }, [fetchRuleSuggestions])

  const applyParsed = (result: ParseResult | null) => {
    if (!result || !result.parsedExpense) return
    const parsed = result.parsedExpense
    setExpenseForm((prev) => ({
      description: parsed.description ?? prev.description,
      amount: parsed.amount != null ? parsed.amount.toString() : prev.amount,
      payerId: parsed.payerId ?? prev.payerId,
      participants:
        parsed.participantIds && parsed.participantIds.length
          ? parsed.participantIds
          : prev.participants,
    }))
    if (result.unresolvedParticipants?.length) {
      notify(`Unresolved people: ${result.unresolvedParticipants.join(', ')}`)
    }
  }

  const handleParse = async () => {
    const result = await onParseNatural(naturalInput)
    applyParsed(result)
  }

  const handleReceiptUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const parsed = await onParseReceipt(file)
    if (parsed && parsed.items) {
      setReceipt({
        items: parsed.items.map((item: ReceiptItem) => ({
          ...item,
          participants: [],
        })),
      })
    }
  }

  const toggleItemParticipant = (itemId: string, participantId: string) => {
    setReceipt((prev) => {
      if (!prev) return prev
      const items = prev.items.map((item) => {
        if (item.id !== itemId) return item
        const isSelected = item.participants.includes(participantId)
        const participantsList = isSelected
          ? item.participants.filter((id) => id !== participantId)
          : [...item.participants, participantId]
        return { ...item, participants: participantsList }
      })
      return { ...prev, items }
    })
  }

  const submitReceiptExpenses = async () => {
    if (!receipt) return
    const created = await onCreateExpensesFromReceipt(receipt.items)
    if (created.length) {
      notify('Created expenses from receipt items.')
    }
  }

  const handleRuleAccept = (rule: SplitRuleSuggestion) => {
    console.log('Accepted rule', rule)
    notify(`Accepted rule: ${rule.ruleName}`)
  }

  const handleRuleDismiss = (rule: SplitRuleSuggestion) => {
    console.log('Dismissed rule', rule)
    notify(`Dismissed rule: ${rule.ruleName}`)
  }

  const checkSuspicious = async () => {
    setChecking(true)
    const res = await fetchSuspiciousExpenses()
    setFlags(res)
    setChecking(false)
    if (res.length === 0) notify('No suspicious expenses found.')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <Card className="bg-card/80 border-border/60 shadow-lg">
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Log</p>
            <CardTitle>Add an expense</CardTitle>
            <CardDescription>Start with natural language or upload a receipt, then review and save.</CardDescription>
          </div>
          <Badge variant="outline" className="text-amber-200 border-amber-400/50">
            Split
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={tab} onValueChange={(v: string) => setTab(v as 'capture' | 'quality')}>
            <div className="flex items-center justify-between mb-2">
              <TabsList>
                <TabsTrigger value="capture">Capture</TabsTrigger>
                <TabsTrigger value="quality">Quality</TabsTrigger>
              </TabsList>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">AI</Badge>
                <span>Natural language + receipts</span>
              </div>
            </div>
            <TabsContent value="capture">
              <div className="grid gap-3 md:grid-cols-2">
                <Card className="bg-background/60">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                          Natural language
                        </p>
                        <CardTitle className="text-lg">Describe the expense</CardTitle>
                      </div>
                      <Badge variant="secondary">AI</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <Textarea
                      id="natural-text"
                      placeholder="I paid ₹5000 for Goa Airbnb for 3 nights, split equally between me, Rahul and Neha"
                      value={naturalInput}
                      onChange={(event) => setNaturalInput(event.target.value)}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button variant="ghost" onClick={() => setNaturalInput('')}>
                        Clear
                      </Button>
                      <Button onClick={handleParse} disabled={parseLoading}>
                        {parseLoading ? 'Parsing…' : 'Parse to form'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-background/60">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Receipt</p>
                        <CardTitle className="text-lg">Upload a file</CardTitle>
                        <CardDescription>Images or PDFs welcome. We’ll pull items and totals for you.</CardDescription>
                      </div>
                      {receiptLoading ? <Badge variant="outline">Parsing…</Badge> : null}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <Input id="receipt-file" type="file" accept="image/*,.pdf" onChange={handleReceiptUpload} />
                    {receipt ? (
                      <p className="text-xs text-muted-foreground">
                        Loaded {receipt.items.length} items. Assign people below.
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="quality">
              <div className="grid gap-3 md:grid-cols-2">
                <Card className="bg-background/60">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Check for mistakes</p>
                        <CardTitle className="text-lg">Anomaly scan</CardTitle>
                      </div>
                      <Button variant="ghost" size="sm" onClick={checkSuspicious} disabled={checking}>
                        {checking ? 'Scanning…' : 'Run scan'}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-0">
                    {flags.length ? (
                      <ul className="space-y-2">
                        {flags.map((flag) => (
                          <li
                            key={flag.expenseId}
                            className={`flex items-start justify-between rounded-lg border px-3 py-2 text-sm ${
                              flag.severity === 'high'
                                ? 'border-red-400/60'
                                : flag.severity === 'medium'
                                  ? 'border-amber-300/60'
                                  : 'border-sky-300/50'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="font-semibold">Expense {flag.expenseId}</div>
                              <div className="text-muted-foreground">{flag.reason}</div>
                            </div>
                            <Badge
                              variant="outline"
                              className={
                                flag.severity === 'high'
                                  ? 'text-red-200 border-red-400/60'
                                  : flag.severity === 'medium'
                                    ? 'text-amber-200 border-amber-300/60'
                                    : 'text-sky-200 border-sky-300/60'
                              }
                            >
                              {flag.severity}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Alert>
                        <AlertTitle>No flags yet</AlertTitle>
                        <AlertDescription>
                          We’ll highlight outliers, duplicates, and missing info when we spot them.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-background/60">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Smart suggestions</p>
                        <CardTitle className="text-lg">Split rules</CardTitle>
                      </div>
                      <Badge variant="outline">Beta</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-0">
                    {suggestions.length ? (
                      <ul className="space-y-2">
                        {suggestions.map((rule) => (
                          <li
                            key={`${rule.trigger.type}-${rule.trigger.value}-${rule.participants.join('-')}`}
                            className="rounded-lg border border-border/60 px-3 py-2 text-sm flex items-start justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="font-semibold">{rule.ruleName}</div>
                              <div className="text-muted-foreground">
                                Trigger: {rule.trigger.type} “{rule.trigger.value}” · Split {rule.splitType} between{' '}
                                {rule.participants.map((id) => getName(id)).join(', ')}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleRuleDismiss(rule)}>
                                Dismiss
                              </Button>
                              <Button size="sm" onClick={() => handleRuleAccept(rule)}>
                                Accept
                              </Button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Alert>
                        <AlertTitle>No smart suggestions yet</AlertTitle>
                        <AlertDescription>Add more expenses to learn your patterns.</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          <Card className="bg-background/60 border-border/70">
            <form onSubmit={handleAddExpense}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Details</p>
                    <CardTitle className="text-lg">Expense form</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <div className="space-y-1">
                  <Label htmlFor="expense-title">What was this for?</Label>
                  <Input
                    id="expense-title"
                    name="expense-title"
                    placeholder="Pizza night, utilities, tickets..."
                    value={expenseForm.description}
                    onChange={(event) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="expense-amount">Amount</Label>
                    <Input
                      id="expense-amount"
                      name="expense-amount"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={expenseForm.amount}
                      onChange={(event) =>
                        setExpenseForm((prev) => ({
                          ...prev,
                          amount: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="payer">Who paid?</Label>
                    <select
                      id="payer"
                      name="payer"
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                      value={expenseForm.payerId}
                      onChange={(event) =>
                        setExpenseForm((prev) => ({
                          ...prev,
                          payerId: event.target.value,
                        }))
                      }
                    >
                      {!participants.length ? <option value="">Add people first</option> : null}
                      {participants.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Split between</Label>
                  <div className="flex flex-wrap gap-2">
                    {participants.length ? (
                      participants.map((person) => {
                        const isSelected =
                          expenseForm.participants.includes(person.id) ||
                          (autoIncludePayer && person.id === expenseForm.payerId)
                        return (
                          <Button
                            key={person.id}
                            type="button"
                            variant={isSelected ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => toggleParticipant(person.id)}
                            className="justify-between"
                          >
                            <span>{person.name}</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              {isSelected ? 'Included' : 'Tap to split'}
                            </span>
                          </Button>
                        )
                      })
                    ) : (
                      <p className="text-sm text-muted-foreground">Add people first to choose who splits this.</p>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    The payer is included automatically. Leave unselected to split evenly only with others.
                  </p>
                </div>
                <Button type="submit" className="w-full" disabled={!participants.length}>
                  Save expense
                </Button>
              </CardContent>
            </form>
          </Card>
        </CardContent>
      </Card>

      {receipt ? (
        <Card className="bg-card/80 border-border/60 shadow-lg">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Receipt items</p>
              <CardTitle>Assign people to each item</CardTitle>
            </div>
            <Badge variant="outline">Receipt</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              {receipt.items.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-3 md:grid-cols-[1.2fr,2fr] rounded-lg border border-border/60 p-3"
                >
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Qty {item.quantity} · {formatAmount(item.total_price || item.unit_price)}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {participants.map((person) => {
                      const isOn = item.participants.includes(person.id)
                      return (
                        <Button
                          key={person.id}
                          type="button"
                          variant={isOn ? 'secondary' : 'outline'}
                          size="sm"
                          onClick={() => toggleItemParticipant(item.id, person.id)}
                        >
                          {person.name}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <Button type="button" onClick={submitReceiptExpenses}>
              Create expenses from receipt
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className="bg-card/80 border-border/60 shadow-lg">
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">History</p>
            <CardTitle>Expenses</CardTitle>
          </div>
          <Badge variant="outline">Log</Badge>
        </CardHeader>
        <CardContent>
          {expenses.length ? (
            <ul className="space-y-3">
              {expenses
                .slice()
                .reverse()
                .map((expense) => {
                  const share = expense.participants.length ? expense.amount / expense.participants.length : 0
                  return (
                    <li
                      key={expense.id}
                      className="rounded-lg border border-border/60 bg-background/40 p-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold">{expense.description}</div>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(expense.createdAt)} · Paid by {getName(expense.payerId)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-amber-200">{formatAmount(expense.amount)}</div>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Delete expense"
                            onClick={() => deleteExpense(expense.id)}
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {expense.participants.map((participantId) => (
                          <Badge key={participantId} variant="secondary" className="flex items-center gap-1">
                            <span>{getName(participantId)}</span>
                            <span className="text-xs text-muted-foreground">
                              {participantId === expense.payerId ? 'payer' : ''}
                            </span>
                            <span className="text-xs text-muted-foreground">{formatAmount(share)}</span>
                          </Badge>
                        ))}
                      </div>
                    </li>
                  )
                })}
            </ul>
          ) : (
            <Alert>
              <AlertTitle>No expenses yet</AlertTitle>
              <AlertDescription>New expenses will land here once you start logging.</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
