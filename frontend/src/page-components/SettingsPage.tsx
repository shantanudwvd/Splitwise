"use client"

import { useState, useEffect } from "react"
import { SettingsIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useExpenses } from "@/components/expense-provider"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

interface Preferences {
  currency: string
  autoIncludePayer: boolean
  showSettlements: boolean
  notificationsEnabled: boolean
  notifyGroupAdds: boolean
  notifyExpenseChanges: boolean
  notifyNews: boolean
  allowSuggestions: boolean
  timezone: string
  language: string
}

interface Profile {
  name: string
  email: string
  phone?: string | null
  avatarUrl?: string | null
}

export function SettingsPage() {
  const { currentUser: contextUser } = useExpenses()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  const [profile, setProfile] = useState<Profile>({
    name: contextUser?.name || "",
    email: contextUser?.email || "",
    phone: "",
  })
  
  const [preferences, setPreferences] = useState<Preferences>({
    currency: "USD",
    autoIncludePayer: true,
    showSettlements: true,
    notificationsEnabled: true,
    notifyGroupAdds: true,
    notifyExpenseChanges: true,
    notifyNews: false,
    allowSuggestions: true,
    timezone: "UTC",
    language: "en",
  })

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('splitwise-token')
  }

  // Fetch profile and preferences on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      
      const token = getAuthToken()
      if (!token) {
        setError("Not authenticated. Please log in.")
        setLoading(false)
        return
      }

      try {
        // Fetch profile
        const profileResponse = await fetch(`${API_URL}/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        if (profileResponse.ok) {
          const profileData = await profileResponse.json()
          if (profileData.user) {
            setProfile({
              name: profileData.user.name || contextUser?.name || "",
              email: profileData.user.email || contextUser?.email || "",
              phone: profileData.user.phone || "",
              avatarUrl: profileData.user.avatarUrl || null,
            })
          }
        } else if (profileResponse.status === 401) {
          setError("Session expired. Please log in again.")
        }

        // Fetch preferences
        const preferencesResponse = await fetch(`${API_URL}/preferences`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        if (preferencesResponse.ok) {
          const preferencesData = await preferencesResponse.json()
          if (preferencesData.preferences) {
            setPreferences(preferencesData.preferences)
          }
        } else if (preferencesResponse.status === 401) {
          setError("Session expired. Please log in again.")
        }
      } catch (err) {
        console.error("Failed to fetch settings:", err)
        setError("Failed to load settings. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(false)

    const token = getAuthToken()
    if (!token) {
      setError("Not authenticated. Please log in.")
      setSaving(false)
      return
    }

    try {
      // Update profile
      const profileResponse = await fetch(`${API_URL}/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: profile.phone || null,
        }),
      })

      if (!profileResponse.ok && profileResponse.status !== 401) {
        throw new Error('Failed to update profile')
      }

      // Update preferences
      const preferencesResponse = await fetch(`${API_URL}/preferences`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      })

      if (!preferencesResponse.ok) {
        if (preferencesResponse.status === 401) {
          setError("Session expired. Please log in again.")
          setSaving(false)
          return
        }
        throw new Error('Failed to update preferences')
      }

      const updatedPreferences = await preferencesResponse.json()
      if (updatedPreferences.preferences) {
        setPreferences(updatedPreferences.preferences)
      }

      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error("Failed to save settings:", err)
      setError("Failed to save settings. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-emerald-500" />
            Settings
          </h1>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-emerald-500" />
          Settings
        </h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
          <p className="text-sm text-emerald-600 dark:text-emerald-400">Settings saved successfully!</p>
        </div>
      )}

      {/* Profile Section */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">Profile</h2>
          <p className="text-sm text-muted-foreground">Your account information</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={profile.name} readOnly className="bg-muted" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={profile.email} readOnly className="bg-muted" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 555-555-5555"
              value={profile.phone || ""}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">Preferences</h2>
          <p className="text-sm text-muted-foreground">Customize your experience</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="currency">Default Currency</Label>
              <p className="text-sm text-muted-foreground">Currency for displaying amounts</p>
            </div>
            <Select
              value={preferences.currency}
              onValueChange={(value) => setPreferences({ ...preferences, currency: value })}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD - US Dollar</SelectItem>
                <SelectItem value="EUR">EUR - Euro</SelectItem>
                <SelectItem value="GBP">GBP - British Pound</SelectItem>
                <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <p className="text-sm text-muted-foreground">Your local timezone</p>
            </div>
            <Select
              value={preferences.timezone}
              onValueChange={(value) => setPreferences({ ...preferences, timezone: value })}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UTC">UTC</SelectItem>
                <SelectItem value="America/New_York">(GMT-05:00) New York</SelectItem>
                <SelectItem value="Europe/London">(GMT+00:00) London</SelectItem>
                <SelectItem value="Asia/Kolkata">(GMT+05:30) Chennai</SelectItem>
                <SelectItem value="Asia/Singapore">(GMT+08:00) Singapore</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="language">Language</Label>
              <p className="text-sm text-muted-foreground">Interface language</p>
            </div>
            <Select
              value={preferences.language}
              onValueChange={(value) => setPreferences({ ...preferences, language: value })}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">Notifications</h2>
          <p className="text-sm text-muted-foreground">Control what notifications you receive</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notifications-enabled">Enable Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive all notifications</p>
            </div>
            <Switch
              id="notifications-enabled"
              checked={preferences.notificationsEnabled}
              onCheckedChange={(checked) => setPreferences({ ...preferences, notificationsEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notify-group-adds">Group Invites</Label>
              <p className="text-sm text-muted-foreground">When someone adds you to a group</p>
            </div>
            <Switch
              id="notify-group-adds"
              checked={preferences.notifyGroupAdds}
              onCheckedChange={(checked) => setPreferences({ ...preferences, notifyGroupAdds: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notify-expense-changes">Expense Updates</Label>
              <p className="text-sm text-muted-foreground">When expenses are added or edited</p>
            </div>
            <Switch
              id="notify-expense-changes"
              checked={preferences.notifyExpenseChanges}
              onCheckedChange={(checked) => setPreferences({ ...preferences, notifyExpenseChanges: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notify-news">News & Updates</Label>
              <p className="text-sm text-muted-foreground">Product news and monthly summaries</p>
            </div>
            <Switch
              id="notify-news"
              checked={preferences.notifyNews}
              onCheckedChange={(checked) => setPreferences({ ...preferences, notifyNews: checked })}
            />
          </div>
        </div>
      </div>

      {/* AI Features Section */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">AI Features</h2>
          <p className="text-sm text-muted-foreground">Enable AI-powered features</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="allow-suggestions">AI Suggestions</Label>
              <p className="text-sm text-muted-foreground">Get smart suggestions for categories and splits</p>
            </div>
            <Switch
              id="allow-suggestions"
              checked={preferences.allowSuggestions}
              onCheckedChange={(checked) => setPreferences({ ...preferences, allowSuggestions: checked })}
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  )
}
