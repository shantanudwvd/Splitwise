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
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TableCell, TableHead } from '@/components/ui/table'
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
    <div className="space-y-12">
      <PageHeader
        title="Add an expense"
        description="Capture a new expense using natural language or a receipt."
        action={
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => historyRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="h-10 border-2 border-black bg-white px-4 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
          >
            VIEW HISTORY
          </Button>
        }
      />

      <SectionCard
        title="LOG"
        description="Start with natural language or upload a receipt."
        badge={
          <div className="border-2 border-black bg-white px-3 py-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">CAPTURE</span>
          </div>
        }
        contentClassName="space-y-6"
      >
        <Tabs value={captureTab} onValueChange={(value) => setCaptureTab(value as 'nl' | 'receipt')} className="space-y-6">
          <TabsList className="grid h-auto grid-cols-2 gap-0 bg-transparent p-0">
            <TabsTrigger 
	              value="nl"
	              className="h-12 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black data-[state=active]:bg-black data-[state=active]:text-white dark:data-[state=active]:bg-white dark:data-[state=active]:text-black"
	            >
	              NATURAL LANGUAGE
	            </TabsTrigger>
	            <TabsTrigger 
	              value="receipt"
	              className="h-12 border-2 border-l-0 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black data-[state=active]:bg-black data-[state=active]:text-white dark:data-[state=active]:bg-white dark:data-[state=active]:text-black"
	            >
	              RECEIPT
	            </TabsTrigger>
          </TabsList>
          <TabsContent value="nl" className="mt-0 space-y-4">
            <div className="space-y-2" style={{ textAlign: 'left' }}>
              <Label 
                htmlFor="natural-text"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                DESCRIBE THE EXPENSE
              </Label>
              <Textarea
                id="natural-text"
                rows={6}
                placeholder="I paid ₹5000 for Goa Airbnb for 3 nights, split equally between me, Rahul and Neha"
                value={naturalInput}
                onChange={(event) => setNaturalInput(event.target.value)}
                className="border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setNaturalInput('')}
                className="h-10 border-2 border-black bg-white px-4 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
              >
                CLEAR
              </Button>
              <Button 
                size="sm" 
                onClick={handleParse} 
                disabled={parseLoading}
                className="h-10 border-2 border-black bg-[#FF4F00] px-4 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50"
              >
                {parseLoading ? 'PARSING…' : 'PARSE TO FORM'}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="receipt" className="mt-0 space-y-4">
            <div className="space-y-2" style={{ textAlign: 'left' }}>
              <Label 
                htmlFor="receipt-file"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                UPLOAD A RECEIPT
              </Label>
              <Input 
                id="receipt-file" 
                type="file" 
                accept="image/*,.pdf" 
                onChange={handleReceiptUpload}
                className="h-12 border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              />
            </div>
            <p className="text-xs font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              PNG, JPG, or PDF are supported. We'll pull items and totals for you.
            </p>
            {receiptLoading ? (
              <div className="border-2 border-black bg-white px-3 py-1 inline-block">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">PARSING…</span>
              </div>
            ) : null}
            {receipt ? (
              <p className="text-xs font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                Loaded {receipt.items.length} items. Assign people below.
              </p>
            ) : null}
          </TabsContent>
        </Tabs>
      </SectionCard>

      <SectionCard title="DETAILS" description="Review and adjust the parsed expense." contentClassName="space-y-6">
        <form onSubmit={handleAddExpense} className="space-y-6" style={{ textAlign: 'left' }}>
          <div className="space-y-2">
            <Label 
              htmlFor="expense-title"
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
            >
              DESCRIPTION
            </Label>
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
              className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label 
                htmlFor="expense-amount"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                AMOUNT
              </Label>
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
                className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              />
            </div>
            <div className="space-y-2">
              <Label 
                htmlFor="payer"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                WHO PAID?
              </Label>
              <select
                id="payer"
                name="payer"
                value={expenseForm.payerId}
                onChange={(event) =>
                  setExpenseForm((prev) => ({
                    ...prev,
                    payerId: event.target.value,
                  }))
                }
                className="h-12 w-full rounded-md border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              >
                {!participants.length ? <option value="">ADD PEOPLE FIRST</option> : null}
                {participants.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label 
                htmlFor="expense-category"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                CATEGORY
              </Label>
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
                className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              />
            </div>
            <div className="space-y-2">
              <Label 
                htmlFor="expense-date"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                DATE
              </Label>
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
                className="h-12 border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">
              SPLIT BETWEEN
            </Label>
            <div className="flex flex-wrap gap-3">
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
                      className={`h-10 border-2 border-black px-4 text-xs font-semibold uppercase tracking-[0.08em] ${
                        isSelected
                          ? 'bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90'
                          : 'bg-white text-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
                      }`}
                    >
                      {person.name.toUpperCase()}
                    </Button>
                  )
                })
              ) : (
                <p className="text-sm font-normal tracking-[-0.01em] text-black/60">
                  Add people first to choose who splits this.
                </p>
              )}
            </div>
            <p className="text-xs font-normal tracking-[-0.01em] text-black/50">
              The payer is included automatically. Leave unselected to split evenly only with others.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button 
              type="submit" 
              className="h-12 w-full border-2 border-black bg-[#FF4F00] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50 sm:w-auto" 
              disabled={!participants.length}
            >
              SAVE EXPENSE
            </Button>
          </div>
        </form>
      </SectionCard>

      {receipt ? (
        <SectionCard
          title="RECEIPT ITEMS"
          description="Assign people to each item"
          badge={
            <div className="border-2 border-black bg-white px-3 py-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">RECEIPT</span>
            </div>
          }
          contentClassName="space-y-6"
        >
          <div className="space-y-4">
            {receipt.items.map((item) => (
              <div
                key={item.id}
                className="grid gap-6 border-2 border-black bg-white p-4 md:grid-cols-[1.2fr,2fr]"
              >
                <div style={{ textAlign: 'left' }}>
                  <div className="text-sm font-bold uppercase tracking-[0.08em] text-black">
                    {item.name.toUpperCase()}
                  </div>
                  <div className="mt-2 text-xs font-normal tracking-[-0.01em] text-black/60">
                    QTY {item.quantity} · {formatAmount(item.total_price || item.unit_price)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {participants.map((person) => {
                    const isOn = item.participants.includes(person.id)
                    return (
                      <Button
                        key={person.id}
                        type="button"
                        variant={isOn ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => toggleItemParticipant(item.id, person.id)}
                        className={`h-10 border-2 border-black px-4 text-xs font-semibold uppercase tracking-[0.08em] ${
                          isOn
                            ? 'bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90'
                            : 'bg-white text-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
                        }`}
                      >
                        {person.name.toUpperCase()}
                      </Button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <Button 
            type="button" 
            onClick={submitReceiptExpenses}
            className="h-12 w-full border-2 border-black bg-[#FF4F00] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90"
          >
            CREATE EXPENSES FROM RECEIPT
          </Button>
        </SectionCard>
      ) : null}

      <SectionCard
        title="QUALITY"
        description="Scan for anomalies and apply rule suggestions."
        badge={
          <div className="border-2 border-black bg-white px-3 py-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">LIVE</span>
          </div>
        }
        contentClassName="space-y-6"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="border-2 border-black bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <div style={{ textAlign: 'left' }}>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">
                  CHECK FOR MISTAKES
                </p>
                <p className="mt-1 text-sm font-semibold text-black">ANOMALY SCAN</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={checkSuspicious} 
                disabled={checking}
                className="h-10 border-2 border-black bg-white px-4 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white disabled:opacity-50"
              >
                {checking ? 'SCANNING…' : 'RUN SCAN'}
              </Button>
            </div>
            <div className="space-y-3">
              {flags.length ? (
                flags.map((flag) => (
                  <div
                    key={flag.expenseId}
                    className={`border-2 p-4 ${
                      flag.severity === 'high'
                          ? 'border-black bg-[#FF4F00]'
                          : flag.severity === 'medium'
                          ? 'border-black bg-black text-white dark:bg-white dark:text-black'
                          : 'border-black bg-white'
                    }`}
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <div style={{ textAlign: 'left' }}>
                        <div className="text-sm font-bold uppercase tracking-[0.08em]">
                          EXPENSE {flag.expenseId}
                        </div>
                        <div className={`mt-1 text-xs font-normal tracking-[-0.01em] ${
                          flag.severity === 'high' ? 'text-white' : flag.severity === 'medium' ? 'text-white' : 'text-black/60'
                        }`}>
                          {flag.reason}
                        </div>
                      </div>
                      <div className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
                        flag.severity === 'high'
                          ? 'bg-white text-[#FF4F00]'
                          : flag.severity === 'medium'
                            ? 'bg-white text-black'
                            : 'bg-black text-white dark:bg-white dark:text-black'
                      }`}>
                        {flag.severity.toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No flags yet."
                  description="We'll highlight outliers, duplicates, and missing info when we spot them."
                />
              )}
            </div>
          </div>

          <div className="border-2 border-black bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <div style={{ textAlign: 'left' }}>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">
                  SMART SUGGESTIONS
                </p>
                <p className="mt-1 text-sm font-semibold text-black">SPLIT RULES</p>
              </div>
              <div className="border-2 border-black bg-white px-3 py-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">BETA</span>
              </div>
            </div>
            <div className="space-y-3">
              {suggestions.length ? (
                suggestions.map((rule) => (
                  <div
                    key={`${rule.trigger.type}-${rule.trigger.value}-${rule.participants.join('-')}`}
                    className="border-2 border-black bg-white p-4"
                  >
                    <div className="mb-3" style={{ textAlign: 'left' }}>
                      <div className="text-sm font-bold uppercase tracking-[0.08em] text-black">
                        {rule.ruleName.toUpperCase()}
                      </div>
                      <div className="mt-2 text-xs font-normal leading-relaxed tracking-[-0.01em] text-black/60">
                        Trigger: {rule.trigger.type} "{rule.trigger.value}" · Split {rule.splitType} between{' '}
                        {rule.participants.map((id) => getName(id)).join(', ')}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleRuleDismiss(rule)}
                        className="h-10 flex-1 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
                      >
                        DISMISS
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => handleRuleAccept(rule)}
                        className="h-10 flex-1 border-2 border-black bg-[#FF4F00] text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90"
                      >
                        ACCEPT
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
          title="HISTORY"
          description="Recent expenses."
          badge={
            <div className="border-2 border-black bg-white px-3 py-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">LOG</span>
            </div>
          }
          contentClassName="space-y-0"
        >
          {expenses.length ? (
            <div className="border-2 border-black bg-white">
              <div className="grid grid-cols-[120px,2fr,120px,100px,80px] border-b-2 border-black px-4 py-3">
                <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                  DATE
                </TableHead>
                <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                  DESCRIPTION
                </TableHead>
                <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                  PAYER
                </TableHead>
                <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                  AMOUNT
                </TableHead>
                <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                  ACTIONS
                </TableHead>
              </div>
              <div>
                {expenses
                  .slice()
                  .reverse()
                  .map((expense, index) => {
                    const share = expense.participants.length ? expense.amount / expense.participants.length : 0
                    return (
                      <div
                        key={expense.id}
                        className={`grid grid-cols-[120px,2fr,120px,100px,80px] px-4 py-4 ${
                          index < expenses.length - 1 ? 'border-b border-black' : ''
                        }`}
                      >
                        <TableCell className="text-xs font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                          {formatDate(expense.createdAt)}
                        </TableCell>
                        <TableCell style={{ textAlign: 'left' }}>
                          <div className="text-sm font-bold uppercase tracking-[0.08em] text-black">
                            {expense.description.toUpperCase()}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {expense.participants.map((participantId) => (
                              <span 
                                key={participantId} 
                                className="border border-black bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-black"
                              >
                                {getName(participantId).toUpperCase()}
                                <span className="ml-1 text-[10px] font-normal text-black/60">
                                  {participantId === expense.payerId ? 'PAYER' : formatAmount(share)}
                                </span>
                              </span>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs font-medium text-black/80" style={{ textAlign: 'left' }}>
                          {getName(expense.payerId).toUpperCase()}
                        </TableCell>
                        <TableCell className="text-sm font-bold tracking-[-0.02em] text-[#FF4F00]" style={{ textAlign: 'left' }}>
                          {formatAmount(expense.amount)}
                        </TableCell>
                        <TableCell style={{ textAlign: 'left' }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Delete expense"
                            onClick={() => deleteExpense(expense.id)}
                            className="h-8 w-8 border-2 border-black bg-white p-0 text-lg font-bold text-black hover:bg-black hover:text-white"
                          >
                            ×
                          </Button>
                        </TableCell>
                      </div>
                    )
                  })}
              </div>
            </div>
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
