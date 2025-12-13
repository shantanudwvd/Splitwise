"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { AuthPage } from "@/page-components/AuthPage"
import { useExpenses } from "@/components/expense-provider"
import { toast } from "@/components/ui/use-toast"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

export default function LoginPage() {
  const router = useRouter()
  const { authToken, setAuthToken, refreshData } = useExpenses()
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin")
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" })
  const [note, setNote] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (authToken) {
      router.replace("/")
    }
  }, [authToken, router])

  const onAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setNote("")

    try {
      const path = authMode === "signup" ? "/auth/signup" : "/auth/login"
      const body =
        authMode === "signup"
          ? { name: authForm.name.trim(), email: authForm.email.trim(), password: authForm.password }
          : { email: authForm.email.trim(), password: authForm.password }

      const res = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.token) {
        throw new Error(data.message || "Authentication failed")
      }

      setAuthToken(data.token)
      toast({ description: authMode === "signup" ? "Account created" : "Signed in" })
      await refreshData()
      router.replace("/")
    } catch (error: any) {
      const message = error?.message || "Authentication failed"
      setNote(message)
      toast({ description: message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPage
      authMode={authMode}
      setAuthMode={setAuthMode}
      authForm={authForm}
      setAuthForm={setAuthForm}
      onAuthSubmit={onAuthSubmit}
      note={submitting ? "Processing..." : note}
    />
  )
}
