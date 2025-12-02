import React, { type FormEvent } from 'react'
import type {
  Expense,
  Participant,
  ReceiptItem,
  Receipt,
  SplitRuleSuggestion,
  SuspiciousExpense,
  GroupInsights,
} from '../types'
import { formatDate } from '../utils/finance'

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
  const [view, setView] = React.useState<'capture' | 'summary'>('capture')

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
        const participants = isSelected
          ? item.participants.filter((id) => id !== participantId)
          : [...item.participants, participantId]
        return { ...item, participants }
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
    <div className="page">
      <section className="panel">
        <div className="panel__head">
          <div>
            <p className="eyebrow">Log</p>
            <h2>Add an expense</h2>
            <p className="helper">Start with natural language or upload a receipt, then review and save.</p>
          </div>
          <div className="pill-switch">
            <button
              type="button"
              className={`pill ${view === 'capture' ? 'active' : ''}`}
              onClick={() => setView('capture')}
            >
              Capture
            </button>
            <button
              type="button"
              className={`pill ${view === 'summary' ? 'active' : ''}`}
              onClick={() => setView('summary')}
            >
              Quality
            </button>
          </div>
        </div>

        {view === 'capture' ? (
          <div className="split-grid">
            <div className="card">
              <div className="card__head">
                <div>
                  <p className="eyebrow">Natural language</p>
                  <h3>Describe the expense</h3>
                </div>
                <span className="badge badge--amber">AI</span>
              </div>
              <textarea
                id="natural-text"
                rows={3}
                placeholder="I paid ₹5000 for Goa Airbnb for 3 nights, split equally between me, Rahul and Neha"
                value={naturalInput}
                onChange={(event) => setNaturalInput(event.target.value)}
              />
              <div className="inline-form__controls">
                <button type="button" className="ghost" onClick={() => setNaturalInput('')}>
                  Clear
                </button>
                <button type="button" className="primary" onClick={handleParse} disabled={parseLoading}>
                  {parseLoading ? 'Parsing…' : 'Parse to form'}
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card__head">
                <div>
                  <p className="eyebrow">Receipt</p>
                  <h3>Upload a file</h3>
                </div>
                {receiptLoading ? <span className="badge">Parsing…</span> : null}
              </div>
              <p className="helper">Images or PDFs welcome. We’ll pull items and totals for you.</p>
              <input id="receipt-file" type="file" accept="image/*,.pdf" onChange={handleReceiptUpload} />
              {receipt ? (
                <div className="helper small">Loaded {receipt.items.length} items. Assign people below.</div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="split-grid">
            <div className="card">
              <div className="card__head">
                <div>
                  <p className="eyebrow">Check for mistakes</p>
                  <h3>Anomaly scan</h3>
                </div>
                <button type="button" className="ghost" onClick={checkSuspicious} disabled={checking}>
                  {checking ? 'Scanning…' : 'Run scan'}
                </button>
              </div>
              {flags.length ? (
                <ul className="suggestion-list">
                  {flags.map((flag) => (
                    <li key={flag.expenseId} className={`suggestion-card severity-${flag.severity}`}>
                      <div className="suggestion-meta">
                        <div className="suggestion-title">Expense {flag.expenseId}</div>
                        <div className="suggestion-desc">{flag.reason}</div>
                      </div>
                      <span className={`badge badge--${flag.severity}`}>{flag.severity}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty">No flags yet. We’ll highlight outliers, duplicates, and missing info.</p>
              )}
            </div>

            <div className="card">
              <div className="card__head">
                <div>
                  <p className="eyebrow">Smart suggestions</p>
                  <h3>Split rules</h3>
                </div>
                <span className="badge">Beta</span>
              </div>
              {suggestions.length ? (
                <ul className="suggestion-list">
                  {suggestions.map((rule) => (
                    <li
                      key={`${rule.trigger.type}-${rule.trigger.value}-${rule.participants.join('-')}`}
                      className="suggestion-card"
                    >
                      <div className="suggestion-meta">
                        <div className="suggestion-title">{rule.ruleName}</div>
                        <div className="suggestion-desc">
                          Trigger: {rule.trigger.type} “{rule.trigger.value}” · Split {rule.splitType} between{' '}
                          {rule.participants.map((id) => getName(id)).join(', ')}
                        </div>
                      </div>
                      <div className="suggestion-actions">
                        <button type="button" className="ghost" onClick={() => handleRuleDismiss(rule)}>
                          Dismiss
                        </button>
                        <button type="button" className="primary" onClick={() => handleRuleAccept(rule)}>
                          Accept rule
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty">No smart suggestions yet. Add more expenses to learn your patterns.</p>
              )}
            </div>
          </div>
        )}

        <form className="stacked" onSubmit={handleAddExpense}>
          <div className="field">
            <label htmlFor="expense-title">What was this for?</label>
            <input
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
          <div className="field-row">
            <div className="field">
              <label htmlFor="expense-amount">Amount</label>
              <input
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
            <div className="field">
              <label htmlFor="payer">Who paid?</label>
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
          <div className="field">
            <label>Split between</label>
            <div className="person-chips">
              {participants.length ? (
                participants.map((person) => {
                  const isSelected =
                    expenseForm.participants.includes(person.id) ||
                    (autoIncludePayer && person.id === expenseForm.payerId)
                  return (
                    <button
                      key={person.id}
                      type="button"
                      className={`person-chip ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleParticipant(person.id)}
                    >
                      <span>{person.name}</span>
                      <span className="chip-hint">
                        {isSelected ? 'Included' : 'Tap to split'}
                      </span>
                    </button>
                  )
                })
              ) : (
                <p className="empty small">Add people first to choose who splits this.</p>
              )}
            </div>
            <p className="helper">
              The payer is included automatically. Leave unselected to split
              evenly only with others.
            </p>
          </div>
          <button type="submit" className="primary wide" disabled={!participants.length}>
            Save expense
          </button>
        </form>
      </section>

      {receipt ? (
        <section className="panel">
          <div className="panel__head">
            <div>
              <p className="eyebrow">Receipt items</p>
              <h2>Assign people to each item</h2>
            </div>
            <span className="badge">Receipt</span>
          </div>
          <div className="receipt-table">
            {receipt.items.map((item) => (
              <div key={item.id} className="receipt-row">
                <div className="receipt-cell">
                  <div className="receipt-name">{item.name}</div>
                  <div className="receipt-meta">
                    Qty {item.quantity} · {formatAmount(item.total_price || item.unit_price)}
                  </div>
                </div>
                <div className="receipt-cell participants">
                  {participants.map((person) => {
                    const isOn = item.participants.includes(person.id)
                    return (
                      <button
                        key={person.id}
                        type="button"
                        className={`person-chip ${isOn ? 'selected' : ''}`}
                        onClick={() => toggleItemParticipant(item.id, person.id)}
                      >
                        {person.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="primary" onClick={submitReceiptExpenses}>
            Create expenses from receipt
          </button>
        </section>
      ) : null}

      <section className="panel wide">
        <div className="panel__head">
          <div>
            <p className="eyebrow">History</p>
            <h2>Expenses</h2>
          </div>
          <span className="badge">Log</span>
        </div>
        {expenses.length ? (
          <ul className="expense-list">
            {expenses
              .slice()
              .reverse()
              .map((expense) => {
                const share = expense.participants.length
                  ? expense.amount / expense.participants.length
                  : 0
                return (
                  <li key={expense.id} className="expense-card">
                    <div className="expense-card__top">
                      <div>
                        <div className="expense-title">{expense.description}</div>
                        <div className="expense-meta">
                          {formatDate(expense.createdAt)} · Paid by {getName(expense.payerId)}
                        </div>
                      </div>
                      <div className="expense-actions">
                        <div className="expense-amount">{formatAmount(expense.amount)}</div>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label="Delete expense"
                          onClick={() => deleteExpense(expense.id)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                    <div className="expense-shares">
                      {expense.participants.map((participantId) => (
                        <span key={participantId} className="share-pill">
                          <span>{getName(participantId)}</span>
                          <span className="share-amount">
                            {participantId === expense.payerId ? 'payer' : ''}
                          </span>
                          <span className="share-amount">{formatAmount(share)}</span>
                        </span>
                      ))}
                    </div>
                  </li>
                )
              })}
          </ul>
        ) : (
          <p className="empty">New expenses will land here.</p>
        )}
      </section>
    </div>
  )
}
