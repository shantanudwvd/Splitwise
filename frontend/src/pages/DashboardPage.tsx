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
    <div className="space-y-12">
      <PageHeader 
        title="Dashboard" 
        description="Overview of your shared expenses and balances." 
      />

      {/* Swiss: Structured grid with high contrast */}
      <div className="grid gap-6 md:grid-cols-[2fr,1fr]">
        <SectionCard title="SHARED EXPENSES">
          <div className="space-y-6" style={{ textAlign: 'left' }}>
            <div>
              <h2 className="mb-3 text-2xl font-bold leading-tight tracking-[-0.02em] text-black md:text-3xl" style={{ textAlign: 'left' }}>
                SPLIT BILLS WITH MATHEMATICAL PRECISION
              </h2>
              <p className="text-base font-normal leading-relaxed tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                Track who paid, who owes, and settle up instantly. Keep every shared cost in one clean place.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button 
                onClick={() => navigate('/expenses')}
                className="h-12 border-2 border-black bg-[#FF4F00] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90"
              >
                ADD EXPENSE
              </Button>
              <Button 
                variant="outline" 
                onClick={secondaryAction.onClick} 
                disabled={dataLoading}
                className="h-12 border-2 border-black bg-white px-6 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white disabled:opacity-50"
              >
                {secondaryAction.label.toUpperCase()}
              </Button>
            </div>
            <div className="border-2 border-black bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 bg-[#FF4F00]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-black">
                    {currentUser?.name?.toUpperCase() ?? 'YOU'}
                  </p>
                  {currentUser?.email ? (
                    <p className="mt-1 text-xs font-normal tracking-[-0.01em] text-black/60">
                      {currentUser.email}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        <div className="grid gap-6 md:grid-cols-1">
          <StatCard label="TRACKED TOTAL" value={formatAmount(totalTracked)} />
          <StatCard label="PEOPLE" value={participants.length.toString()} helperText="Active in this group" />
          <StatCard label="EXPENSES" value={expenses.length.toString()} helperText="Logged so far" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <SectionCard
          title="INSIGHTS"
          description="Group summary"
          badge={
            <div className="border-2 border-black bg-white px-3 py-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">
                {insightsLoading ? 'LOADING' : 'LIVE'}
              </span>
            </div>
          }
          contentClassName="space-y-6"
        >
          {insightsLoading ? (
            <p className="text-sm font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              Crunching the numbers…
            </p>
          ) : insights ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                <StatCard label="OVERALL SPEND" value={formatAmount(insights.totals.overall)} />
                <StatCard label="TOP CATEGORY" value={topCategory.toUpperCase()} />
              </div>
              {summary ? (
                <p className="text-sm font-normal leading-relaxed tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                  {summary}
                </p>
              ) : null}
              {Object.keys(insights.totals.byPerson).length ? (
                <div className="border-2 border-black bg-white">
                  <div className="grid grid-cols-3 border-b-2 border-black px-4 py-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                      PERSON
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                      SHARE
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                      NET
                    </span>
                  </div>
                  {Object.entries(insights.totals.byPerson).map(([id, amount], index) => (
                    <div 
                      key={id} 
                      className={`grid grid-cols-3 px-4 py-3 ${index < Object.entries(insights.totals.byPerson).length - 1 ? 'border-b border-black' : ''}`}
                    >
                      <span className="text-sm font-semibold text-black" style={{ textAlign: 'left' }}>
                        {getName(id).toUpperCase()}
                      </span>
                      <span className="text-sm font-medium text-black/80" style={{ textAlign: 'left' }}>
                        {formatAmount(amount)}
                      </span>
                      <span className="text-sm font-medium text-black/80" style={{ textAlign: 'left' }}>
                        {formatAmount(insights.netBalances[id] || 0)}
                      </span>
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
          title="BALANCES"
          description="Where things stand"
          badge={
            <div className="border-2 border-black bg-white px-3 py-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">
                {dataLoading ? 'LOADING…' : 'LIVE'}
              </span>
            </div>
          }
          contentClassName="space-y-6"
        >
          {dataLoading ? (
            <p className="text-sm font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              Loading your data…
            </p>
          ) : participants.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {participants.map((person) => {
                  const balance = ledger[person.id] ?? 0
                  const paid = totals.paid[person.id] ?? 0
                  const owes = totals.owes[person.id] ?? 0
                  const isPositive = balance > 0.009
                  const isNegative = balance < -0.009
                  return (
                    <div
                      key={person.id}
                      className="border-2 border-black bg-white p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-bold uppercase tracking-[0.08em] text-black">
                          {person.name.toUpperCase()}
                        </span>
                        <div className={`px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] ${
                          isPositive 
                            ? 'bg-[#FF4F00] text-white' 
                            : isNegative 
                              ? 'bg-black text-white' 
                              : 'bg-white border-2 border-black text-black'
                        }`}>
                          {formatAmount(balance)}
                        </div>
                      </div>
                      <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.08em] ${
                        isPositive 
                          ? 'text-[#FF4F00]' 
                          : isNegative 
                            ? 'text-black' 
                            : 'text-black/60'
                      }`} style={{ textAlign: 'left' }}>
                        {isPositive ? 'OWED' : isNegative ? 'OWES' : 'SETTLED'}
                      </p>
                      <p className="text-xs font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                        Paid {formatAmount(paid)} · Share {formatAmount(owes)}
                      </p>
                    </div>
                  )
                })}
              </div>
              <div className="space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                  SETTLE UP
                </p>
                {!showSettlements ? (
                  <p className="text-sm font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                    Settlements are hidden in your preferences.
                  </p>
                ) : everyoneSettled ? (
                  <div className="border-2 border-black bg-[#FF4F00] p-4">
                    <p className="text-sm font-bold uppercase tracking-[0.08em] text-white" style={{ textAlign: 'left' }}>
                      EVERYONE IS SQUARE
                    </p>
                  </div>
                ) : settlements.length ? (
                  <div className="space-y-3">
                    {settlements.map((settlement) => (
                      <div
                        key={`${settlement.fromId}-${settlement.toId}`}
                        className="border-2 border-black bg-white p-4"
                      >
                        <div className="mb-3 grid grid-cols-2 gap-4">
                          <div style={{ textAlign: 'left' }}>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">FROM</p>
                            <span className="mt-1 block text-sm font-bold text-black">
                              {getName(settlement.fromId).toUpperCase()}
                            </span>
                          </div>
                          <div style={{ textAlign: 'left' }}>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">TO</p>
                            <span className="mt-1 block text-sm font-bold text-black">
                              {getName(settlement.toId).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="border-t-2 border-black pt-3">
                          <p className="text-lg font-bold tracking-[-0.02em] text-[#FF4F00]" style={{ textAlign: 'left' }}>
                            {formatAmount(settlement.amount)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                    Add expenses to see how to settle up.
                  </p>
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
