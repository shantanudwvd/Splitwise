"use client"

import { useState } from "react"
import { useExpenses } from "@/components/expense-provider"
import { Button } from "@/components/ui/button"
import { PlusIcon, SearchIcon, ArrowUpIcon, ArrowDownIcon } from "@/components/icons"
import { AddFriendDialog } from "@/components/add-friend-dialog"

export function FriendsPage() {
  const { friends, settleUp } = useExpenses()
  const [searchQuery, setSearchQuery] = useState("")
  const [showAddDialog, setShowAddDialog] = useState(false)

  const filteredFriends = friends.filter(
    (friend) =>
      friend.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      friend.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const owedToYou = friends.filter((f) => f.balance > 0)
  const youOwe = friends.filter((f) => f.balance < 0)
  const settledUp = friends.filter((f) => f.balance === 0)

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Friends</h1>
          <p className="text-muted-foreground">Manage friends and balances</p>
        </div>
        <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => setShowAddDialog(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Friend
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search friends..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-11 pl-10 pr-4 rounded-lg bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        />
      </div>

      {/* Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-emerald-500/10 rounded-xl p-5 border border-emerald-500/20">
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownIcon className="w-5 h-5 text-emerald-600" />
            <p className="text-sm text-emerald-700">Owed to you</p>
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            ${owedToYou.reduce((acc, f) => acc + f.balance, 0).toFixed(2)}
          </p>
          <p className="text-sm text-emerald-600/70 mt-1">{owedToYou.length} friends</p>
        </div>

        <div className="bg-red-500/10 rounded-xl p-5 border border-red-500/20">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpIcon className="w-5 h-5 text-red-500" />
            <p className="text-sm text-red-600">You owe</p>
          </div>
          <p className="text-2xl font-bold text-red-500">
            ${Math.abs(youOwe.reduce((acc, f) => acc + f.balance, 0)).toFixed(2)}
          </p>
          <p className="text-sm text-red-500/70 mt-1">{youOwe.length} friends</p>
        </div>

        <div className="bg-muted rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-full bg-muted-foreground/20 flex items-center justify-center">
              <span className="text-xs text-muted-foreground">✓</span>
            </div>
            <p className="text-sm text-muted-foreground">Settled up</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{settledUp.length}</p>
          <p className="text-sm text-muted-foreground mt-1">friends</p>
        </div>
      </div>

      {/* Friends List */}
      <div className="space-y-4">
        {/* Owed to you */}
        {filteredFriends.filter((f) => f.balance > 0).length > 0 && (
          <div className="bg-card rounded-xl border border-border">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-semibold text-emerald-600 flex items-center gap-2">
                <ArrowDownIcon className="w-4 h-4" />
                Owed to you
              </h2>
            </div>
            <div className="divide-y divide-border">
              {filteredFriends
                .filter((f) => f.balance > 0)
                .map((friend) => (
                  <div key={friend.id} className="flex items-center gap-4 px-6 py-4">
                    <img
                      src={friend.avatar || "/placeholder.svg"}
                      alt={friend.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{friend.name}</p>
                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                    </div>
                    <div className="text-right mr-4">
                      <p className="font-semibold text-emerald-600">+${friend.balance.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">owes you</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => settleUp(friend.id)}>
                      Remind
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* You owe */}
        {filteredFriends.filter((f) => f.balance < 0).length > 0 && (
          <div className="bg-card rounded-xl border border-border">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-semibold text-red-500 flex items-center gap-2">
                <ArrowUpIcon className="w-4 h-4" />
                You owe
              </h2>
            </div>
            <div className="divide-y divide-border">
              {filteredFriends
                .filter((f) => f.balance < 0)
                .map((friend) => (
                  <div key={friend.id} className="flex items-center gap-4 px-6 py-4">
                    <img
                      src={friend.avatar || "/placeholder.svg"}
                      alt={friend.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{friend.name}</p>
                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                    </div>
                    <div className="text-right mr-4">
                      <p className="font-semibold text-red-500">-${Math.abs(friend.balance).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">you owe</p>
                    </div>
                    <Button
                      className="bg-emerald-500 hover:bg-emerald-600 text-white"
                      size="sm"
                      onClick={() => settleUp(friend.id)}
                    >
                      Pay
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Settled up */}
        {filteredFriends.filter((f) => f.balance === 0).length > 0 && (
          <div className="bg-card rounded-xl border border-border">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-semibold text-muted-foreground">Settled up</h2>
            </div>
            <div className="divide-y divide-border">
              {filteredFriends
                .filter((f) => f.balance === 0)
                .map((friend) => (
                  <div key={friend.id} className="flex items-center gap-4 px-6 py-4">
                    <img
                      src={friend.avatar || "/placeholder.svg"}
                      alt={friend.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{friend.name}</p>
                      <p className="text-sm text-muted-foreground">{friend.email}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">All settled</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      <AddFriendDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
    </div>
  )
}

