"use client"

import Link from "next/link"
import { useExpenses } from "@/components/expense-provider"
import { Button } from "@/components/ui/button"
import { ChevronRightIcon } from "@/components/icons"

export function FriendsBalances() {
  const { friends, settleUp } = useExpenses()
  const friendsWithBalances = friends.filter((f) => f.balance !== 0)

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <h2 className="font-semibold text-foreground">Friend Balances</h2>
        <Link href="/friends" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
          View all
          <ChevronRightIcon className="w-4 h-4" />
        </Link>
      </div>
      <div className="divide-y divide-border">
        {friendsWithBalances.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-muted-foreground">All settled up!</p>
          </div>
        ) : (
          friendsWithBalances.map((friend) => (
            <div key={friend.id} className="flex items-center gap-4 px-6 py-4">
              <img src={friend.avatar || "/placeholder.svg"} alt={friend.name} className="w-10 h-10 rounded-full" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{friend.name}</p>
                <p className={`text-sm ${friend.balance > 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {friend.balance > 0
                    ? `owes you $${friend.balance.toFixed(2)}`
                    : `you owe $${Math.abs(friend.balance).toFixed(2)}`}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => settleUp(friend.id)} className="text-xs">
                Settle up
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
