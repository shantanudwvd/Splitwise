"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useExpenses } from "@/components/expense-provider"
import { Button } from "@/components/ui/button"
import { PlusIcon, ChevronRightIcon, SearchIcon } from "@/components/icons"
import { CreateGroupDialog } from "@/components/create-group-dialog"

export function GroupsPage() {
  const { groups, expenses, friends, currentUser } = useExpenses()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const filteredGroups = groups.filter((group) => group.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const getGroupStats = (groupId: string) => {
    const groupExpenses = expenses.filter((e) => e.groupId === groupId)
    const total = groupExpenses.reduce((acc, e) => acc + e.amount, 0)
    return { total, count: groupExpenses.length }
  }

  const getMemberNames = (memberIds: string[] | undefined) => {
    if (!memberIds) return "No members"
    return memberIds
      .map((id) => {
        if (currentUser && id === currentUser.id) return "You"
        const friend = friends.find((f) => f.id === id)
        return friend?.name || "Unknown"
      })
      .slice(0, 3)
      .join(", ")
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Groups</h1>
          <p className="text-muted-foreground">Manage your expense groups</p>
        </div>
        <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => setShowCreateDialog(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          New Group
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search groups..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-11 pl-10 pr-4 rounded-lg bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        />
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGroups.map((group) => {
          const stats = getGroupStats(group.id)
          return (
            <Link
              key={group.id}
              href={`/groups/${group.id}`}
              className="bg-card rounded-xl border border-border p-5 hover:border-emerald-500/50 transition-all hover:shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                  style={{ backgroundColor: `${group.color || "#10B981"}20` }}
                >
                  {group.icon || "🏠"}
                </div>
                <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-1">{group.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{getMemberNames(group.members)}</p>
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Total spent</p>
                  <p className="font-semibold text-foreground">${stats.total.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Expenses</p>
                  <p className="font-semibold text-foreground">{stats.count}</p>
                </div>
              </div>
            </Link>
          )
        })}

        {/* Empty state or create new */}
        {filteredGroups.length === 0 && searchQuery && (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No groups found matching "{searchQuery}"</p>
          </div>
        )}
      </div>

      <CreateGroupDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
    </div>
  )
}

