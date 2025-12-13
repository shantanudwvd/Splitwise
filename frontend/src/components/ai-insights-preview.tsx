"use client"

import Link from "next/link"
import { useExpenses } from "@/components/expense-provider"
import { ChevronRightIcon, TrendingUpIcon, LightbulbIcon, AlertIcon, SparklesIcon } from "@/components/icons"

export function AIInsightsPreview() {
  const { insights } = useExpenses()
  const topInsights = insights.slice(0, 2)

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "spending_trend":
        return TrendingUpIcon
      case "saving_tip":
        return LightbulbIcon
      case "unusual_expense":
        return AlertIcon
      default:
        return SparklesIcon
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-600"
      case "medium":
        return "bg-amber-500/10 text-amber-600"
      default:
        return "bg-emerald-500/10 text-emerald-600"
    }
  }

  return (
    <div className="bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-xl border border-emerald-500/20">
      <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-500/20">
        <div className="flex items-center gap-2">
          <SparklesIcon className="w-5 h-5 text-emerald-500" />
          <h2 className="font-semibold text-foreground">AI Insights</h2>
        </div>
        <Link href="/insights" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
          View all
          <ChevronRightIcon className="w-4 h-4" />
        </Link>
      </div>
      <div className="p-4 space-y-3">
        {topInsights.map((insight) => {
          const Icon = getInsightIcon(insight.type)
          return (
            <div key={insight.id} className="bg-card rounded-lg p-4 border border-border">
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${getPriorityColor(insight.priority)}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">{insight.title}</p>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{insight.description}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
