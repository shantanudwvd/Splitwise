import React from 'react'
import type { Expense, GroupInsights, Participant, Settlement, User } from '../types'
import { computeTotals, isSettled } from '../utils/finance'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'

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
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <Card className="bg-card/80 border-border/60 shadow-lg">
        <CardHeader className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Shared expenses</p>
          <CardTitle className="text-3xl">Split bills without the awkward math.</CardTitle>
          <CardDescription>
            Track who paid, who owes, and settle up instantly. Save your group from spreadsheets and memory lapses.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={resetAll} disabled={dataLoading}>
              Reset everything
            </Button>
            <Badge variant="secondary">Signed in as {currentUser?.name}</Badge>
            <Badge variant="outline">{currentUser?.email}</Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="bg-background/60 border-border/70">
              <CardContent className="pt-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Tracked</p>
                <div className="text-2xl font-bold">{formatAmount(totalTracked)}</div>
              </CardContent>
            </Card>
            <Card className="bg-background/60 border-border/70">
              <CardContent className="pt-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">People</p>
                <div className="text-2xl font-bold">{participants.length}</div>
              </CardContent>
            </Card>
            <Card className="bg-background/60 border-border/70">
              <CardContent className="pt-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Expenses</p>
                <div className="text-2xl font-bold">{expenses.length}</div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/80 border-border/60 shadow-lg">
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Insights</p>
            <CardTitle>Group summary</CardTitle>
          </div>
          <Badge variant="outline">{insightsLoading ? 'Loading' : 'Live'}</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {insightsLoading ? (
            <p className="text-sm text-muted-foreground">Crunching the numbers…</p>
          ) : insights ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Card className="bg-background/60 border-border/70">
                  <CardContent className="pt-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Overall spend</p>
                    <div className="text-xl font-semibold">{formatAmount(insights.totals.overall)}</div>
                  </CardContent>
                </Card>
                <Card className="bg-background/60 border-border/70">
                  <CardContent className="pt-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Top category</p>
                    <div className="text-xl font-semibold">
                      {Object.entries(insights.totals.byCategory).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'}
                    </div>
                  </CardContent>
                </Card>
              </div>
              {summary ? <p className="text-sm text-muted-foreground">{summary}</p> : null}
              {Object.keys(insights.totals.byPerson).length ? (
                <div className="overflow-hidden rounded-lg border border-border/60">
                  <div className="grid grid-cols-3 bg-background/60 px-3 py-2 text-xs uppercase tracking-[0.1em] text-muted-foreground">
                    <span>Person</span>
                    <span>Share</span>
                    <span>Net balance</span>
                  </div>
                  {Object.entries(insights.totals.byPerson).map(([id, amount]) => (
                    <div key={id} className="grid grid-cols-3 px-3 py-2 text-sm border-t border-border/40">
                      <span>{getName(id)}</span>
                      <span>{formatAmount(amount)}</span>
                      <span>{formatAmount(insights.netBalances[id] || 0)}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No insights yet.</p>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card/80 border-border/60 shadow-lg">
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Balances</p>
            <CardTitle>Where things stand</CardTitle>
          </div>
          <Badge variant="outline">{dataLoading ? 'Loading…' : 'Live'}</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {dataLoading ? (
            <p className="text-sm text-muted-foreground">Loading your data…</p>
          ) : participants.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {participants.map((person) => {
                const balance = ledger[person.id] ?? 0
                const paid = totals.paid[person.id] ?? 0
                const owes = totals.owes[person.id] ?? 0
                const tone = balance > 0.009 ? 'text-emerald-200' : balance < -0.009 ? 'text-rose-200' : 'text-slate-200'
                return (
                  <Card key={person.id} className="bg-background/60 border-border/60">
                    <CardContent className="pt-4 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{person.name}</span>
                        <Badge variant="outline">{formatAmount(balance)}</Badge>
                      </div>
                      <p className={`text-sm ${tone}`}>
                        {balance > 0.009 ? 'They are owed' : balance < -0.009 ? 'They owe' : 'Settled'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Paid {formatAmount(paid)} · Share {formatAmount(owes)}
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Add people to calculate balances.</p>
          )}

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Settle up</p>
              <CardTitle className="text-lg">Recommended transfers</CardTitle>
            </div>
          </div>
          {!showSettlements ? (
            <p className="text-sm text-muted-foreground">Settlements are hidden in your preferences.</p>
          ) : dataLoading ? (
            <p className="text-sm text-muted-foreground">Calculating…</p>
          ) : everyoneSettled ? (
            <p className="text-sm text-muted-foreground">Everyone is square. 🎉</p>
          ) : settlements.length ? (
            <div className="space-y-2">
              {settlements.map((settlement) => (
                <Card key={`${settlement.fromId}-${settlement.toId}`} className="bg-background/50 border-border/50">
                  <CardContent className="pt-3 grid grid-cols-3 gap-2 items-center">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">From</p>
                      <div className="font-semibold">{getName(settlement.fromId)}</div>
                    </div>
                    <div className="text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Amount</p>
                      <div className="font-bold text-amber-200">{formatAmount(settlement.amount)}</div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">To</p>
                      <div className="font-semibold">{getName(settlement.toId)}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Add expenses to see how to settle up.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
