"use client"

import { useExpenses } from "@/components/expense-provider"
import { ArrowUpIcon, ArrowDownIcon } from "@/components/icons"

export function BalanceCard() {
  const { getTotalBalance, getOwedToYou, getYouOwe } = useExpenses()

  const totalBalance = getTotalBalance()
  const owedToYou = getOwedToYou()
  const youOwe = getYouOwe()

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Balance */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <p className="text-sm text-muted-foreground mb-1">Total Balance</p>
        <p className={`text-3xl font-bold ${totalBalance >= 0 ? "text-emerald-600" : "text-red-500"}`}>
          {totalBalance >= 0 ? "+" : ""}${Math.abs(totalBalance).toFixed(2)}
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          {totalBalance >= 0 ? "You are owed overall" : "You owe overall"}
        </p>
      </div>

      {/* Owed to you */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <ArrowDownIcon className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-sm text-muted-foreground">Owed to you</p>
        </div>
        <p className="text-2xl font-bold text-emerald-600">${owedToYou.toFixed(2)}</p>
      </div>

      {/* You owe */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
            <ArrowUpIcon className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-sm text-muted-foreground">You owe</p>
        </div>
        <p className="text-2xl font-bold text-red-500">${youOwe.toFixed(2)}</p>
      </div>
    </div>
  )
}
