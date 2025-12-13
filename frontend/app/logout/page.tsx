"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useExpenses } from "@/components/expense-provider"

export default function LogoutPage() {
  const router = useRouter()
  const { signOut } = useExpenses()

  useEffect(() => {
    signOut()
    router.replace("/login")
  }, [router, signOut])

  return null
}
