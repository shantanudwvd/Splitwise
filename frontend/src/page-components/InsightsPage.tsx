"use client"

import { useState, useEffect, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useExpenses } from "@/components/expense-provider"
import { categoryConfig } from "@/lib/store"
import {
  SparklesIcon,
  TrendingUpIcon,
  LightbulbIcon,
  AlertIcon,
  ChevronRightIcon,
  LoaderIcon,
} from "@/components/icons"
import { Button } from "@/components/ui/button"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

export function InsightsPage() {
  const { expenses, friends, groups, insights: storedInsights } = useExpenses()
  const [activeTab, setActiveTab] = useState<"insights" | "chat">("insights")
  const [generatedInsights, setGeneratedInsights] = useState<typeof storedInsights | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Calculate context for AI chat
  const expenseContext = JSON.stringify({
    totalExpenses: expenses.length,
    totalAmount: expenses.reduce((acc, e) => acc + e.amount, 0),
    byCategory: Object.entries(categoryConfig).map(([key, config]) => ({
      category: config.label,
      amount: expenses.filter((e) => e.category === key).reduce((acc, e) => acc + e.amount, 0),
      count: expenses.filter((e) => e.category === key).length,
    })),
    recentExpenses: expenses.slice(0, 5),
    friendBalances: friends.map((f) => ({ name: f.name, balance: f.balance })),
    groups: groups.map((g) => ({ name: g.name, members: g.members?.length || g.memberCount })),
  })

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: `${API_URL}/api/chat` }),
    body: { context: expenseContext },
  } as any)
  const [input, setInput] = useState("")

  // Generate AI insights
  const generateInsights = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch(`${API_URL}/api/generate-insights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expenses, friends, groups }),
      })
      const result = await response.json()
      if (result.success) {
        setGeneratedInsights(result.data.insights)
      }
    } catch (error) {
      console.error("Failed to generate insights:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  // Auto-scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [messages])

  const displayInsights = generatedInsights || storedInsights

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
        return "bg-red-500/10 text-red-600 border-red-500/20"
      case "medium":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20"
      default:
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
    }
  }

  // Calculate spending by category
  const spendingByCategory = Object.entries(categoryConfig)
    .map(([key, config]) => ({
      key,
      ...config,
      amount: expenses.filter((e) => e.category === key).reduce((acc, e) => acc + e.amount, 0),
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const totalSpending = expenses.reduce((acc, e) => acc + e.amount, 0)

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <SparklesIcon className="w-6 h-6 text-emerald-500" />
            AI Insights
          </h1>
          <p className="text-muted-foreground">Smart analysis of your spending patterns</p>
        </div>
        <Button
          className="bg-emerald-500 hover:bg-emerald-600 text-white"
          onClick={generateInsights}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <SparklesIcon className="w-4 h-4 mr-2" />
              Refresh Insights
            </>
          )}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveTab("insights")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "insights"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Insights
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "chat"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          AI Assistant
        </button>
      </div>

      {activeTab === "insights" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Insights List */}
          <div className="lg:col-span-2 space-y-4">
            {displayInsights.map((insight, index) => {
              const Icon = getInsightIcon(insight.type)
              return (
                <div
                  key={insight.id || index}
                  className={`rounded-xl border p-5 ${getPriorityColor(insight.priority)}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${getPriorityColor(insight.priority)}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-foreground">{insight.title}</h3>
                        {insight.amount && (
                          <span className="text-sm font-medium text-foreground">${insight.amount.toFixed(2)}</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                      {insight.category && (
                        <div className="flex items-center gap-2 mt-3">
                          <span className="text-lg">{categoryConfig[insight.category]?.icon}</span>
                          <span className="text-xs text-muted-foreground">
                            {categoryConfig[insight.category]?.label}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Spending Breakdown */}
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-6 text-white">
              <h3 className="text-sm font-medium text-white/80 mb-1">Total Spending</h3>
              <p className="text-3xl font-bold mb-4">${totalSpending.toFixed(2)}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-white/70">Expenses</p>
                  <p className="text-lg font-semibold">{expenses.length}</p>
                </div>
                <div>
                  <p className="text-xs text-white/70">Average</p>
                  <p className="text-lg font-semibold">
                    ${expenses.length > 0 ? (totalSpending / expenses.length).toFixed(2) : "0.00"}
                  </p>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-card rounded-xl border border-border">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Spending by Category</h3>
              </div>
              <div className="p-4 space-y-3">
                {spendingByCategory.map((cat) => (
                  <div key={cat.key} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>{cat.icon}</span>
                        <span className="text-foreground">{cat.label}</span>
                      </div>
                      <span className="font-medium text-foreground">${cat.amount.toFixed(2)}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(cat.amount / totalSpending) * 100}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* AI Chat */
        <div className="bg-card rounded-xl border border-border h-[calc(100vh-300px)] flex flex-col">
          {/* Chat Messages */}
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                  <SparklesIcon className="w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Hi! I'm your AI financial assistant</h3>
                <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                  Ask me anything about your expenses, spending patterns, or get personalized saving tips.
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    "How much did I spend on food?",
                    "Who owes me money?",
                    "Give me saving tips",
                    "What's my biggest expense?",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setInput(suggestion)
                        sendMessage({ text: suggestion })
                      }}
                      className="px-4 py-2 bg-muted rounded-full text-sm text-foreground hover:bg-muted/80 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.role === "user" ? "bg-emerald-500 text-white" : "bg-muted text-foreground"
                    }`}
                  >
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return (
                          <p key={index} className="text-sm whitespace-pre-wrap">
                            {part.text}
                          </p>
                        )
                      }
                      return null
                    })}
                  </div>
                </div>
              ))
            )}
            {(status as any) === "in_progress" && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <LoaderIcon className="w-4 h-4 animate-spin text-emerald-500" />
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-border">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (input.trim()) {
                  sendMessage({ text: input })
                  setInput("")
                }
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your expenses..."
                className="flex-1 h-11 px-4 rounded-lg bg-muted border-0 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                disabled={(status as any) === "in_progress"}
              />
              <Button
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
                disabled={!input.trim() || (status as any) === "in_progress"}
              >
                <ChevronRightIcon className="w-4 h-4 rotate-0" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
