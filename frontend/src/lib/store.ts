import type { User } from "@/types/expense"

// Current user (can be fetched from backend in the future)
export const currentUser: User = {
  id: "user-1",
  name: "Alex Morgan",
  email: "alex@example.com",
  avatar: "/professional-avatar.png",
}

// Category configuration (static, not from backend)
export const categoryConfig: Record<string, { label: string; color: string; icon: string }> = {
  food: { label: "Food & Dining", color: "#F59E0B", icon: "🍔" },
  transport: { label: "Transport", color: "#3B82F6", icon: "🚗" },
  entertainment: { label: "Entertainment", color: "#8B5CF6", icon: "🎬" },
  utilities: { label: "Utilities", color: "#10B981", icon: "💡" },
  shopping: { label: "Shopping", color: "#EC4899", icon: "🛍️" },
  travel: { label: "Travel", color: "#06B6D4", icon: "✈️" },
  health: { label: "Health", color: "#EF4444", icon: "🏥" },
  rent: { label: "Rent", color: "#6366F1", icon: "🏠" },
  other: { label: "Other", color: "#6B7280", icon: "📦" },
}
