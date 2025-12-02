import React, { type FormEvent } from 'react'
import type {
  Expense,
  Participant,
  ReceiptItem,
  Receipt,
  SplitRuleSuggestion,
  SuspiciousExpense,
} from '@/types'
import { formatDate } from '@/utils/finance'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionCard } from '@/components/layout/SectionCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

type Props = {
  participants: Participant[]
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
  activeGroupId: string | null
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
    date?: string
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
  activeGroupId,
}: Props) => {
  const historyRef = React.useRef<HTMLDivElement | null>(null)
  const [captureTab, setCaptureTab] = React.useState<'nl' | 'receipt'>('nl')
  const [naturalInput, setNaturalInput] = React.useState('')
  const [receipt, setReceipt] = React.useState<{ items: (ReceiptItem & { participants: string[] })[] } | null>(null)
  const [suggestions, setSuggestions] = React.useState<SplitRuleSuggestion[]>([])
  const [flags, setFlags] = React.useState<SuspiciousExpense[]>([])
  const [checking, setChecking] = React.useState(false)

  React.useEffect(() => {
    fetchRuleSuggestions(activeGroupId)
      .then(setSuggestions)
      .catch(() => {})
  }, [fetchRuleSuggestions, activeGroupId])

  const applyParsed = (result: ParseResult | null) => {
    if (!result || !result.parsedExpense) return
    const parsed = result.parsedExpense
    setExpenseForm((prev) => ({
      description: parsed.description ?? prev.description,
      amount: parsed.amount != null ? parsed.amount.toString() : prev.amount,
      payerId: parsed.payerId ?? prev.payerId,
      category: parsed.category ?? prev.category,
      participants:
        parsed.participantIds && parsed.participantIds.length
          ? parsed.participantIds
          : prev.participants,
      date: parsed.date ?? prev.date,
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
    const res = await fetchSuspiciousExpenses(activeGroupId)
    setFlags(res)
    setChecking(false)
    if (res.length === 0) notify('No suspicious expenses found.')
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Add an expense"
        description="Capture a new expense using natural language or a receipt."
        action={
          <Button variant="outline" size="sm" onClick={() => historyRef.current?.scrollIntoView({ behavior: 'smooth' })}>
            View history
          </Button>
        }
      />

      <SectionCard
        title="Log"
        description="Start with natural language or upload a receipt."
        badge={<Badge variant="outline">Capture</Badge>}
        contentClassName="space-y-4"
      >
        <Tabs value={captureTab} onValueChange={(value) => setCaptureTab(value as 'nl' | 'receipt')} className="space-y-3">
          <TabsList>
            <TabsTrigger value="nl">Natural language</TabsTrigger>
            <TabsTrigger value="receipt">Receipt</TabsTrigger>
          </TabsList>
          <TabsContent value="nl" className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="natural-text">Describe the expense</Label>
              <Textarea
                id="natural-text"
                rows={4}
                placeholder="I paid ₹5000 for Goa Airbnb for 3 nights, split equally between me, Rahul and Neha"
                value={naturalInput}
                onChange={(event) => setNaturalInput(event.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setNaturalInput('')}>
                Clear
              </Button>
              <Button size="sm" onClick={handleParse} disabled={parseLoading}>
                {parseLoading ? 'Parsing…' : 'Parse to form'}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="receipt" className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="receipt-file">Upload a receipt</Label>
              <Input id="receipt-file" type="file" accept="image/*,.pdf" onChange={handleReceiptUpload} />
            </div>
            <p className="text-xs text-muted-foreground">PNG, JPG, or PDF are supported. We’ll pull items and totals for you.</p>
            {receiptLoading ? <Badge variant="outline">Parsing…</Badge> : null}
            {receipt ? (
              <p className="text-xs text-muted-foreground">Loaded {receipt.items.length} items. Assign people below.</p>
            ) : null}
          </TabsContent>
        </Tabs>
      </SectionCard>

      <SectionCard title="Details" description="Review and adjust the parsed expense." contentClassName="pt-2">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="expense-title">Description</Label>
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
            <div className="space-y-2">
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
            <div className="space-y-2">
              <Label htmlFor="payer">Who paid?</Label>
              <Select
                id="payer"
                name="payer"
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
              </Select>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="expense-category">Category</Label>
              <Input
                id="expense-category"
                name="expense-category"
                placeholder="Meals, travel, utilities..."
                value={expenseForm.category ?? ''}
                onChange={(event) =>
                  setExpenseForm((prev) => ({
                    ...prev,
                    category: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expense-date">Date</Label>
              <Input
                id="expense-date"
                name="expense-date"
                type="date"
                value={expenseForm.date ?? ''}
                onChange={(event) =>
                  setExpenseForm((prev) => ({
                    ...prev,
                    date: event.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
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
                      <span className="ml-2 text-xs text-muted-foreground">{isSelected ? 'Included' : 'Tap to split'}</span>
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

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Button type="submit" className="w-full sm:w-auto" disabled={!participants.length}>
              Save expense
            </Button>
          </div>
        </form>
      </SectionCard>

      {receipt ? (
        <SectionCard
          title="Receipt items"
          description="Assign people to each item"
          badge={<Badge variant="outline">Receipt</Badge>}
          contentClassName="space-y-3"
        >
          <div className="space-y-2">
            {receipt.items.map((item) => (
              <div
                key={item.id}
                className="grid gap-3 rounded-lg border border-border/60 bg-background/50 p-3 md:grid-cols-[1.2fr,2fr]"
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
        </SectionCard>
      ) : null}

      <SectionCard
        title="Quality"
        description="Scan for anomalies and apply rule suggestions."
        badge={<Badge variant="outline">Live</Badge>}
        contentClassName="space-y-3"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Check for mistakes
                </p>
                <p className="text-sm text-foreground">Anomaly scan</p>
              </div>
              <Button variant="ghost" size="sm" onClick={checkSuspicious} disabled={checking}>
                {checking ? 'Scanning…' : 'Run scan'}
              </Button>
            </div>
            <div className="mt-2 space-y-2">
              {flags.length ? (
                flags.map((flag) => (
                  <div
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
                          ? 'border-red-400/60 text-red-200'
                          : flag.severity === 'medium'
                            ? 'border-amber-300/60 text-amber-200'
                            : 'border-sky-300/60 text-sky-200'
                      }
                    >
                      {flag.severity}
                    </Badge>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No flags yet."
                  description="We’ll highlight outliers, duplicates, and missing info when we spot them."
                />
              )}
            </div>
          </div>

          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Smart suggestions
                </p>
                <p className="text-sm text-foreground">Split rules</p>
              </div>
              <Badge variant="outline">Beta</Badge>
            </div>
            <div className="mt-2 space-y-2">
              {suggestions.length ? (
                suggestions.map((rule) => (
                  <div
                    key={`${rule.trigger.type}-${rule.trigger.value}-${rule.participants.join('-')}`}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border/60 px-3 py-2 text-sm"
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
                  </div>
                ))
              ) : (
                <EmptyState title="No smart suggestions yet." description="Add more expenses to learn your patterns." />
              )}
            </div>
          </div>
        </div>
      </SectionCard>

      <div ref={historyRef}>
        <SectionCard
          title="History"
          description="Recent expenses."
          badge={<Badge variant="outline">Log</Badge>}
          contentClassName="space-y-3"
        >
          {expenses.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Payer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses
                  .slice()
                  .reverse()
                  .map((expense) => {
                    const share = expense.participants.length ? expense.amount / expense.participants.length : 0
                    return (
                      <TableRow key={expense.id}>
                        <TableCell className="text-muted-foreground">{formatDate(expense.createdAt)}</TableCell>
                        <TableCell>
                          <div className="font-semibold">{expense.description}</div>
                          <div className="mt-1 flex flex-wrap gap-1 text-xs text-muted-foreground">
                            {expense.participants.map((participantId) => (
                              <span key={participantId} className="rounded bg-muted/30 px-2 py-0.5">
                                {getName(participantId)}
                                <span className="ml-1 text-[11px] text-muted-foreground">
                                  {participantId === expense.payerId ? 'payer' : formatAmount(share)}
                                </span>
                              </span>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{getName(expense.payerId)}</TableCell>
                        <TableCell className="text-right font-semibold text-amber-200">
                          {formatAmount(expense.amount)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Delete expense"
                            onClick={() => deleteExpense(expense.id)}
                          >
                            ×
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              title="No expenses yet."
              description="New expenses will land here once you start logging."
            />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
