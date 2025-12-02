import React from 'react'
import type { Expense, GroupInsights, Participant, Settlement, User } from '../types'
import { computeTotals, isSettled } from '../utils/finance'

export const DashboardPage = ({
  dataLoading,
  totalTracked,
  participants,
  expenses,
  resetAll,
  currentUser,
  getName,
  ledger,
  settlements,
  totals,
  formatAmount,
  showSettlements,
  fetchGroupInsights,
}: {
  dataLoading: boolean
  totalTracked: number
  participants: Participant[]
  expenses: Expense[]
  resetAll: () => void
  currentUser: User | null
  getName: (id: string) => string
  ledger: Record<string, number>
  settlements: Settlement[]
  totals: ReturnType<typeof computeTotals>
  formatAmount: (value: number) => string
  showSettlements: boolean
  fetchGroupInsights: (
    groupId?: string | null,
    range?: { startDate?: string; endDate?: string },
  ) => Promise<{ insights: GroupInsights | null; summary: string | null }>
}) => {
  const everyoneSettled = isSettled(participants, ledger)
  const [insights, setInsights] = React.useState<GroupInsights | null>(null)
  const [summary, setSummary] = React.useState<string | null>(null)
  const [insightsLoading, setInsightsLoading] = React.useState(false)

  React.useEffect(() => {
    const run = async () => {
      setInsightsLoading(true)
      const result = await fetchGroupInsights()
      setInsights(result.insights)
      setSummary(result.summary)
      setInsightsLoading(false)
    }
    run()
  }, [fetchGroupInsights])

  return (
    <div className="page">
      <header className="hero">
        <div className="hero__eyebrow">Shared expenses</div>
        <h1>Split bills without the awkward math.</h1>
        <p className="hero__lede">
          Track who paid, who owes, and settle up instantly. Save your group
          from spreadsheets and memory lapses.
        </p>
        <div className="hero__actions">
          <button type="button" className="ghost" onClick={resetAll} disabled={dataLoading}>
            Reset everything
          </button>
        </div>
        <div className="hero__stats">
          <div className="stat-card">
            <span className="stat-label">Tracked</span>
            <div className="stat-value">{formatAmount(totalTracked)}</div>
          </div>
          <div className="stat-card">
            <span className="stat-label">People</span>
            <div className="stat-value">{participants.length}</div>
          </div>
          <div className="stat-card">
            <span className="stat-label">Expenses</span>
            <div className="stat-value">{expenses.length}</div>
          </div>
        </div>
        <div className="hero__status">
          <div className="hero__tag">
            Signed in as <strong>{currentUser?.name}</strong> ({currentUser?.email})
          </div>
        </div>
      </header>

      <section className="panel">
        <div className="panel__head">
          <div>
            <p className="eyebrow">Insights</p>
            <h2>Group summary</h2>
          </div>
          <span className="badge">{insightsLoading ? 'Loading' : 'Live'}</span>
        </div>
        {insightsLoading ? (
          <p className="empty">Crunching the numbers…</p>
        ) : insights ? (
          <div className="insights-grid">
            <div className="insight-card">
              <div className="insight-label">Overall spend</div>
              <div className="insight-value">{formatAmount(insights.totals.overall)}</div>
            </div>
            <div className="insight-card">
              <div className="insight-label">Top category</div>
              <div className="insight-value">
                {Object.entries(insights.totals.byCategory)
                  .sort((a, b) => b[1] - a[1])[0]?.[0] || '—'}
              </div>
            </div>
          </div>
        ) : (
          <p className="empty">No insights yet.</p>
        )}
        {summary ? <p className="helper">{summary}</p> : null}
        {insights && Object.keys(insights.totals.byPerson).length ? (
          <div className="insights-table">
            <div className="insights-table__row insights-table__header">
              <div>Person</div>
              <div>Share</div>
              <div>Net balance</div>
            </div>
            {Object.entries(insights.totals.byPerson).map(([id, amount]) => (
              <div key={id} className="insights-table__row">
                <div>{getName(id)}</div>
                <div>{formatAmount(amount)}</div>
                <div>{formatAmount(insights.netBalances[id] || 0)}</div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section className="panel">
        <div className="panel__head">
          <div>
            <p className="eyebrow">Balances</p>
            <h2>Where things stand</h2>
          </div>
          <span className="badge badge--mint">{dataLoading ? 'Loading...' : 'Live'}</span>
        </div>
        {dataLoading ? (
          <p className="empty">Loading your data…</p>
        ) : participants.length ? (
          <div className="balance-grid">
            {participants.map((person) => {
              const balance = ledger[person.id] ?? 0
              const paid = totals.paid[person.id] ?? 0
              const owes = totals.owes[person.id] ?? 0
              const tone =
                balance > 0.009
                  ? 'positive'
                  : balance < -0.009
                    ? 'negative'
                    : 'neutral'
              return (
                <div key={person.id} className={`balance-card ${tone}`}>
                  <div className="balance-name">{person.name}</div>
                  <div className="balance-amount">{formatAmount(balance)}</div>
                  <p className="balance-meta">
                    Paid {formatAmount(paid)} · Share {formatAmount(owes)}
                  </p>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="empty">Add people to calculate balances.</p>
        )}

        <div className="panel__head settlements">
          <div>
            <p className="eyebrow">Settle up</p>
            <h3>Recommended transfers</h3>
          </div>
        </div>
        {!showSettlements ? (
          <p className="empty">Settlements are hidden in your preferences.</p>
        ) : dataLoading ? (
          <p className="empty">Calculating…</p>
        ) : everyoneSettled ? (
          <p className="empty">Everyone is square. 🎉</p>
        ) : settlements.length ? (
          <ul className="settlement-list">
            {settlements.map((settlement) => (
              <li key={`${settlement.fromId}-${settlement.toId}`} className="settlement-item">
                <div>
                  <div className="settlement-label">From</div>
                  <div className="settlement-name">{getName(settlement.fromId)}</div>
                </div>
                <div className="settlement-amount">
                  {formatAmount(settlement.amount)}
                </div>
                <div className="settlement-to">
                  <div className="settlement-label">To</div>
                  <div className="settlement-name">{getName(settlement.toId)}</div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Add expenses to see how to settle up.</p>
        )}
      </section>
    </div>
  )
}
