"use client"

import { useState } from "react"
import { useExpenses } from "@/components/expense-provider"
import { ActivityIcon, SearchIcon } from "@/components/icons"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function ActivityPage() {
  const { activities } = useExpenses()
  const [filter, setFilter] = useState<"all" | "expense_added" | "payment_made" | "group_created" | "friend_added">(
    "all",
  )
  const [searchQuery, setSearchQuery] = useState("")

  let filteredActivities = activities.filter((activity) => filter === "all" || activity.type === filter)
  if (searchQuery) {
    filteredActivities = filteredActivities.filter((activity) =>
      activity.description.toLowerCase().includes(searchQuery.toLowerCase()),
    )
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "expense_added":
        return "💰"
      case "payment_made":
        return "✅"
      case "group_created":
        return "👥"
      case "friend_added":
        return "👤"
      default:
        return "📝"
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case "expense_added":
        return "bg-emerald-500/10 text-emerald-600"
      case "payment_made":
        return "bg-blue-500/10 text-blue-600"
      case "group_created":
        return "bg-purple-500/10 text-purple-600"
      case "friend_added":
        return "bg-amber-500/10 text-amber-600"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <ActivityIcon className="w-6 h-6 text-emerald-500" />
          Activity Feed
        </h1>
        <p className="text-muted-foreground">Track all your expense and payment activities</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter activities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Activities</SelectItem>
            <SelectItem value="expense_added">Expenses</SelectItem>
            <SelectItem value="payment_made">Payments</SelectItem>
            <SelectItem value="group_created">Groups</SelectItem>
            <SelectItem value="friend_added">Friends</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Activities List */}
      <div className="space-y-3">
        {filteredActivities.length === 0 ? (
          <div className="text-center py-12 rounded-xl border border-dashed border-border">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
              <ActivityIcon className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">No activities found</h3>
            <p className="text-muted-foreground">
              {searchQuery || filter !== "all"
                ? "Try adjusting your search or filter"
                : "Your activity feed will appear here"}
            </p>
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors"
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${getActivityColor(activity.type)}`}
              >
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{activity.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {new Date(activity.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  {activity.amount && (
                    <>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs font-medium text-foreground">${activity.amount.toFixed(2)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}


