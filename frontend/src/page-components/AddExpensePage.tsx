"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useExpenses } from "@/components/expense-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { categoryConfig } from "@/lib/store"
import { CameraIcon, SparklesIcon, LoaderIcon, CheckIcon, ArrowLeftIcon } from "@/components/icons"
import type { ExpenseCategory } from "@/types/expense"

const getCurrencySymbol = (code?: string) => {
  switch (code) {
    case "INR":
      return "₹"
    case "EUR":
      return "€"
    case "GBP":
      return "£"
    case "JPY":
      return "¥"
    case "CAD":
      return "C$"
    case "AUD":
      return "A$"
    case "CHF":
      return "CHF"
    case "ZAR":
      return "R"
    default:
      return "$"
  }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

export function AddExpensePage() {
  const { addExpense, groups, friends, currentUser, authToken, preferences } = useExpenses()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form state
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<ExpenseCategory>("other")
  const [selectedGroup, setSelectedGroup] = useState("")
  const [selectedFriends, setSelectedFriends] = useState<string[]>([])
  const [splitType] = useState<"equal" | "exact" | "percentage">("equal")
  const [paidBy, setPaidBy] = useState("")
  
  // Set default paidBy when currentUser is available
  useEffect(() => {
    if (currentUser && !paidBy) {
      setPaidBy(currentUser.id)
    }
  }, [currentUser, paidBy])
  const [merchant, setMerchant] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  // AI state
  const [isScanning, setIsScanning] = useState(false)
  const [isCategorizing, setIsCategorizing] = useState(false)
  const [aiCategorized, setAiCategorized] = useState(false)
  const [scanResult, setScanResult] = useState<{
    description?: string
    amount?: number
    category?: ExpenseCategory
    merchant?: string
  } | null>(null)

  // Auto-categorize when description changes
  const handleDescriptionBlur = useCallback(async () => {
    if (description.length > 3 && !aiCategorized) {
      setIsCategorizing(true)
      try {
        const response = await fetch(`${API_URL}/api/categorize-expense`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
          body: JSON.stringify({ description, amount: amount || 0, merchant }),
        })
        const result = await response.json()
        if (result.success && result.data) {
          setCategory(result.data.category)
          setAiCategorized(true)
        }
      } catch (error) {
        console.error("Categorization failed:", error)
      } finally {
        setIsCategorizing(false)
      }
    }
  }, [description, amount, merchant, aiCategorized])

  // Handle receipt scan
  const handleReceiptScan = async (file: File) => {
    setIsScanning(true)
    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = e.target?.result as string
        const response = await fetch(`${API_URL}/api/scan-receipt`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
          body: JSON.stringify({ image: base64 }),
        })
        const result = await response.json()
        if (result.success && result.data) {
          setScanResult(result.data)
          setDescription(result.data.description || "")
          setAmount(result.data.amount?.toString() || "")
          setCategory(result.data.category || "other")
          setMerchant(result.data.merchant || "")
          if (result.data.date) setDate(result.data.date)
          setAiCategorized(true)
        }
        setIsScanning(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error("Receipt scan failed:", error)
      setIsScanning(false)
    }
  }

  // Toggle friend selection
  const toggleFriend = (friendId: string) => {
    setSelectedFriends((prev) => (prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]))
  }

  // Handle group selection
  const handleGroupSelect = (groupId: string) => {
    setSelectedGroup(groupId)
    if (groupId) {
      const group = groups.find((g) => g.id === groupId)
      if (group && group.members && currentUser) {
        setSelectedFriends(group.members.filter((m) => m !== currentUser.id))
      }
    } else {
      setSelectedFriends([])
    }
  }

  // Calculate splits
  const calculateSplits = () => {
    if (!currentUser) return []
    const totalPeople = selectedFriends.length + 1 // +1 for current user
    const amountNum = Number.parseFloat(amount) || 0

    if (splitType === "equal") {
      const perPerson = amountNum / totalPeople
      return [
        { userId: currentUser.id, amount: perPerson },
        ...selectedFriends.map((id) => ({ userId: id, amount: perPerson })),
      ]
    }
    // For simplicity, default to equal split
    return [
      { userId: currentUser.id, amount: amountNum / totalPeople },
      ...selectedFriends.map((id) => ({ userId: id, amount: amountNum / totalPeople })),
    ]
  }

  // Submit expense
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!description || !amount || !currentUser || !paidBy) return

    const newExpense = {
      id: `exp-${Date.now()}`,
      description,
      amount: Number.parseFloat(amount),
      category,
      currency: preferences.currency,
      date,
      paidBy,
      splitWith: selectedFriends,
      splitType,
      splits: calculateSplits(),
      groupId: selectedGroup || null,
      aiCategorized,
      merchant: merchant || undefined,
    }

    addExpense(newExpense as any)
    router.push("/")
  }

  const availableFriends = selectedGroup
    ? friends.filter((f) => groups.find((g) => g.id === selectedGroup)?.members?.includes(f.id))
    : friends

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Back to dashboard
        </Link>

        {/* Main Form Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Expense</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track a new shared expense</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* AI Receipt Scanner */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800 p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <SparklesIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">AI Receipt Scanner</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Scan a receipt to auto-fill details</p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleReceiptScan(file)
                }}
              />

              <Button
                type="button"
                variant="outline"
                className="w-full bg-white dark:bg-gray-800 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 h-12 font-medium"
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
              >
                {isScanning ? (
                  <>
                    <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
                    Scanning receipt...
                  </>
                ) : (
                  <>
                    <CameraIcon className="w-4 h-4 mr-2" />
                    Upload Receipt Photo
                  </>
                )}
              </Button>

              {scanResult && (
                <div className="mt-4 p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                    <CheckIcon className="w-4 h-4" />
                    Receipt scanned successfully
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </Label>
              <div className="relative">
                <Input
                  id="description"
                  placeholder="e.g., Dinner at Italian restaurant"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    setAiCategorized(false)
                  }}
                  onBlur={handleDescriptionBlur}
                  className="h-12 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                {isCategorizing && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <LoaderIcon className="w-4 h-4 animate-spin text-emerald-500" />
                  </div>
                )}
                {aiCategorized && !isCategorizing && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <SparklesIcon className="w-4 h-4 text-emerald-500" />
                  </div>
                )}
              </div>
            </div>

            {/* Amount and Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Amount
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                    {getCurrencySymbol(preferences.currency)}
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="pl-7 h-12 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-12 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Merchant */}
            <div className="space-y-2">
              <Label htmlFor="merchant" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Merchant (optional)
              </Label>
              <Input
                id="merchant"
                placeholder="e.g., Whole Foods, Uber"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="h-12 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            {/* Category */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</Label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {Object.entries(categoryConfig).map(([key, config]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setCategory(key as ExpenseCategory)
                      setAiCategorized(false)
                    }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all border-2 ${
                      category === key
                        ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 dark:border-emerald-400 shadow-sm"
                        : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <span className="text-2xl">{config.icon}</span>
                    <span
                      className={`text-xs font-medium ${
                        category === key
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {config.label.split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Group Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Group (optional)</Label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleGroupSelect("")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                    !selectedGroup
                      ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400"
                      : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  No group
                </button>
                {groups.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => handleGroupSelect(group.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                      selectedGroup === group.id
                        ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 dark:border-emerald-400"
                        : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <span className="text-lg">{group.icon}</span>
                    <span
                      className={
                        selectedGroup === group.id
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-gray-700 dark:text-gray-300"
                      }
                    >
                      {group.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Split With */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Split with</Label>
              {availableFriends.length === 0 ? (
                <div className="text-center py-8 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                  <p className="text-sm text-gray-500 dark:text-gray-400">No friends available</p>
                <Link href="/friends" className="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 mt-2 inline-block">
                  Add friends
                </Link>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {availableFriends.map((friend) => (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => toggleFriend(friend.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors border-2 ${
                        selectedFriends.includes(friend.id)
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700"
                          : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <img
                        src={friend.avatar || "/placeholder.svg"}
                        alt={friend.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <span className="flex-1 text-left font-medium text-gray-900 dark:text-white">{friend.name}</span>
                      {selectedFriends.includes(friend.id) && (
                        <div className="w-6 h-6 rounded-full bg-emerald-500 dark:bg-emerald-600 flex items-center justify-center">
                          <CheckIcon className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Paid By */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Paid by</Label>
              <div className="flex flex-wrap gap-2">
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setPaidBy(currentUser.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                    paidBy === currentUser.id
                      ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400"
                      : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  <img
                    src={currentUser.avatar || "/placeholder.svg"}
                    alt={currentUser.name}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span>You</span>
                </button>
              )}
                {selectedFriends.map((friendId) => {
                  const friend = friends.find((f) => f.id === friendId)
                  if (!friend) return null
                  return (
                    <button
                      key={friendId}
                      type="button"
                      onClick={() => setPaidBy(friendId)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                        paidBy === friendId
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400"
                          : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <img
                        src={friend.avatar || "/placeholder.svg"}
                        alt={friend.name}
                        className="w-5 h-5 rounded-full object-cover"
                      />
                      <span>{friend.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="outline"
                className="flex-1 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 h-12 font-medium"
                onClick={() => router.push("/")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white h-12 font-medium"
                disabled={!description || !amount}
              >
                Add Expense
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
