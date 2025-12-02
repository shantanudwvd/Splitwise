import React from 'react'
import type { Preferences, User } from '../types'
import { formatCurrency } from '../utils/finance'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Label } from '../components/ui/label'
import { Input } from '../components/ui/input'

const currencyOptions = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'CHF', 'ZAR']

export const ProfilePage = ({
  currentUser,
  preferences,
  setPreferences,
}: {
  currentUser: User | null
  preferences: Preferences
  setPreferences: React.Dispatch<React.SetStateAction<Preferences>>
}) => {
  const [rates, setRates] = React.useState<Record<string, number>>({})
  const [ratesDate, setRatesDate] = React.useState<string | null>(null)

  React.useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch(
          `https://api.frankfurter.app/latest?from=USD&to=${currencyOptions.filter((c) => c !== 'USD').join(',')}`,
        )
        const data = await res.json()
        if (data?.rates) {
          setRates({ USD: 1, ...data.rates })
          setRatesDate(data.date ?? null)
        }
      } catch (error) {
        console.warn('Could not load currency rates', error)
      }
    }
    fetchRates()
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <Card className="bg-card/80 border-border/60 shadow-lg">
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Profile</p>
            <CardTitle>Your preferences</CardTitle>
          </div>
            <Badge variant="outline">Account</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 rounded-lg border border-border/60 bg-background/50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <div className="font-semibold">{currentUser?.name}</div>
              <div className="text-sm text-muted-foreground">{currentUser?.email}</div>
            </div>
            <Badge variant="secondary">Default currency: {preferences.currency}</Badge>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                value={preferences.currency}
                onChange={(event) => setPreferences((prev) => ({ ...prev, currency: event.target.value }))}
              >
                {currencyOptions.map((code) => (
                  <option key={code} value={code}>
                    {code} — {sampleValueFor(code, rates)}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                Live rates powered by frankfurter.app{ratesDate ? ` · ${ratesDate}` : ''}.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Expense preferences</Label>
              <label className="flex items-center gap-2 text-sm">
                <Input
                  type="checkbox"
                  checked={preferences.autoIncludePayer}
                  onChange={(event) => setPreferences((prev) => ({ ...prev, autoIncludePayer: event.target.checked }))}
                  className="h-4 w-4"
                />
                <span>Automatically include payer in split</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Input
                  type="checkbox"
                  checked={preferences.showSettlements}
                  onChange={(event) => setPreferences((prev) => ({ ...prev, showSettlements: event.target.checked }))}
                  className="h-4 w-4"
                />
                <span>Show settle-up recommendations</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Input
                  type="checkbox"
                  checked={preferences.notificationsEnabled}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, notificationsEnabled: event.target.checked }))
                  }
                  className="h-4 w-4"
                />
                <span>Show in-app notifications</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const sampleValueFor = (code: string, rates: Record<string, number>) => {
  const sampleBase = 1
  const rate = rates[code] ?? (code === 'USD' ? 1 : 0)
  return rate ? formatCurrency(sampleBase * rate, code) : `${code} — loading…`
}
