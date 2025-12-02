import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { Expense, GroupInsights, Participant, Settlement, User } from '@/types'
import { computeTotals, isSettled } from '@/utils/finance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionCard } from '@/components/layout/SectionCard'
import { StatCard } from '@/components/layout/StatCard'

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
  activeGroupId,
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
  activeGroupId: string | null
}) => {
  const navigate = useNavigate()
  const everyoneSettled = isSettled(participants, ledger)
  const [insights, setInsights] = React.useState<GroupInsights | null>(null)
  const [summary, setSummary] = React.useState<string | null>(null)
  const [insightsLoading, setInsightsLoading] = React.useState(false)

  React.useEffect(() => {
    const run = async () => {
      setInsightsLoading(true)
      const result = await fetchGroupInsights(activeGroupId)
      setInsights(result.insights)
      setSummary(result.summary)
      setInsightsLoading(false)
    }
    run()
  }, [fetchGroupInsights, activeGroupId])

  const topCategory =
    insights && Object.keys(insights.totals.byCategory).length
      ? Object.entries(insights.totals.byCategory).sort((a, b) => b[1] - a[1])[0]?.[0]
      : '—'

  const secondaryAction = participants.length
    ? { label: 'Reset everything', onClick: () => resetAll() }
    : { label: 'Invite people', onClick: () => navigate('/people') }

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Overview of your shared expenses and balances." />

      <div className="grid gap-4 lg:grid-cols-[2fr,1.2fr]">
        <SectionCard title="Shared expenses">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold leading-6 md:text-xl">Split bills without the awkward math.</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Track who paid, who owes, and settle up instantly. Keep every shared cost in one clean place.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => navigate('/expenses')}>Add expense</Button>
              <Button variant="outline" onClick={secondaryAction.onClick} disabled={dataLoading}>
                {secondaryAction.label}
              </Button>
            </div>
            <div className="inline-flex items-center gap-2 rounded-md border border-border/60 bg-background/60 px-3 py-2 text-xs text-muted-foreground">
              <Badge variant="secondary">{currentUser?.name ?? 'You'}</Badge>
              {currentUser?.email ? <span>{currentUser.email}</span> : null}
            </div>
          </div>
        </SectionCard>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <StatCard label="Tracked total" value={formatAmount(totalTracked)} />
          <StatCard label="People" value={participants.length.toString()} helperText="Active in this group" />
          <StatCard label="Expenses" value={expenses.length.toString()} helperText="Logged so far" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title="Insights"
          description="Group summary"
          badge={<Badge variant="outline">{insightsLoading ? 'Loading' : 'Live'}</Badge>}
          contentClassName="space-y-3"
        >
          {insightsLoading ? (
            <p className="text-sm text-muted-foreground">Crunching the numbers…</p>
          ) : insights ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <StatCard label="Overall spend" value={formatAmount(insights.totals.overall)} />
                <StatCard label="Top category" value={topCategory} />
              </div>
              {summary ? <p className="text-sm text-muted-foreground">{summary}</p> : null}
              {Object.keys(insights.totals.byPerson).length ? (
                <div className="rounded-lg border border-border/60 bg-background/60">
                  <div className="grid grid-cols-3 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    <span>Person</span>
                    <span>Share</span>
                    <span>Net</span>
                  </div>
                  {Object.entries(insights.totals.byPerson).map(([id, amount]) => (
                    <div key={id} className="grid grid-cols-3 border-t border-border/40 px-3 py-2 text-sm">
                      <span className="font-medium text-foreground">{getName(id)}</span>
                      <span className="text-muted-foreground">{formatAmount(amount)}</span>
                      <span className="text-muted-foreground">{formatAmount(insights.netBalances[id] || 0)}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState title="No insights yet." description="Log a few expenses to see spending trends." />
          )}
        </SectionCard>

        <SectionCard
          title="Balances"
          description="Where things stand"
          badge={<Badge variant="outline">{dataLoading ? 'Loading…' : 'Live'}</Badge>}
          contentClassName="space-y-3"
        >
          {dataLoading ? (
            <p className="text-sm text-muted-foreground">Loading your data…</p>
          ) : participants.length ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {participants.map((person) => {
                  const balance = ledger[person.id] ?? 0
                  const paid = totals.paid[person.id] ?? 0
                  const owes = totals.owes[person.id] ?? 0
                  const tone =
                    balance > 0.009
                      ? 'text-emerald-200'
                      : balance < -0.009
                        ? 'text-rose-200'
                        : 'text-muted-foreground'
                  return (
                    <div
                      key={person.id}
                      className="rounded-lg border border-border/60 bg-background/50 p-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{person.name}</span>
                        <Badge variant="outline">{formatAmount(balance)}</Badge>
                      </div>
                      <p className={`text-xs ${tone}`}>
                        {balance > 0.009 ? 'They are owed' : balance < -0.009 ? 'They owe' : 'Settled'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Paid {formatAmount(paid)} · Share {formatAmount(owes)}
                      </p>
                    </div>
                  )
                })}
              </div>
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Settle up
                </p>
                {!showSettlements ? (
                  <p className="text-sm text-muted-foreground">Settlements are hidden in your preferences.</p>
                ) : everyoneSettled ? (
                  <p className="text-sm text-muted-foreground">Everyone is square. 🎉</p>
                ) : settlements.length ? (
                  <div className="space-y-2">
                    {settlements.map((settlement) => (
                      <div
                        key={`${settlement.fromId}-${settlement.toId}`}
                        className="rounded-lg border border-border/50 bg-background/40 p-3"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <div>
                            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">From</p>
                            <span className="font-semibold">{getName(settlement.fromId)}</span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">To</p>
                            <span className="font-semibold">{getName(settlement.toId)}</span>
                          </div>
                        </div>
                        <div className="mt-2 text-right text-base font-semibold text-amber-200">
                          {formatAmount(settlement.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Add expenses to see how to settle up.</p>
                )}
              </div>
            </>
          ) : (
            <EmptyState title="Add people to calculate balances." />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
