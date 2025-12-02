import React from 'react'
import type { Preferences, User } from '@/types'
import { formatCurrency } from '@/utils/finance'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionCard } from '@/components/layout/SectionCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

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
  const [ratesUpdatedAt, setRatesUpdatedAt] = React.useState<number | null>(null)
  const [loadingRates, setLoadingRates] = React.useState(false)

  const loadRates = React.useCallback(
    async (force = false) => {
      const cacheKey = 'fx-rates-cache'
      const staleMs = 10 * 60 * 1000 // 10 minutes
      if (!force) {
        const cachedRaw = typeof window !== 'undefined' ? window.localStorage.getItem(cacheKey) : null
        if (cachedRaw) {
          try {
            const cached = JSON.parse(cachedRaw) as { rates: Record<string, number>; date: string; ts: number }
            if (Date.now() - cached.ts < staleMs) {
              setRates(cached.rates)
              setRatesDate(cached.date)
              setRatesUpdatedAt(cached.ts)
              return
            }
          } catch {
            // ignore cache parse errors
          }
        }
      }

      setLoadingRates(true)
      try {
        const res = await fetch(
          `https://api.frankfurter.app/latest?from=USD&to=${currencyOptions.filter((c) => c !== 'USD').join(',')}`,
        )
        const data = await res.json()
        if (data?.rates) {
          const next = { USD: 1, ...data.rates }
          setRates(next)
          setRatesDate(data.date ?? null)
          setRatesUpdatedAt(Date.now())
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(
              cacheKey,
              JSON.stringify({ rates: next, date: data.date ?? null, ts: Date.now() }),
            )
          }
        }
      } catch (error) {
        console.warn('Could not load currency rates', error)
      } finally {
        setLoadingRates(false)
      }
    },
    [],
  )

  React.useEffect(() => {
    loadRates()
    const interval = setInterval(() => loadRates(true), 10 * 60 * 1000)
    return () => clearInterval(interval)
  }, [loadRates])

  return (
    <div className="space-y-4">
      <PageHeader title="Profile" description="Your account details and expense preferences." />

      <div className="space-y-4 max-w-3xl">
        <SectionCard
          title="Account"
          description="Signed-in details and defaults."
          badge={<Badge variant="outline">Account</Badge>}
          contentClassName="space-y-4"
        >
          <div className="flex flex-col gap-3 rounded-lg border border-border/60 bg-background/50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <div className="font-semibold">{currentUser?.name ?? '—'}</div>
              <div className="text-sm text-muted-foreground">{currentUser?.email}</div>
            </div>
            <Badge variant="secondary">Default currency: {preferences.currency}</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr,auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                id="currency"
                value={preferences.currency}
                onChange={(event) => setPreferences((prev) => ({ ...prev, currency: event.target.value }))}
              >
                {currencyOptions.map((code) => (
                  <option key={code} value={code}>
                    {code} — {sampleValueFor(code, rates)}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-muted-foreground">
                Live rates powered by frankfurter.app{ratesDate ? ` · ${ratesDate}` : ''}.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:items-end">
              <Button variant="outline" size="sm" onClick={() => loadRates(true)} disabled={loadingRates}>
                {loadingRates ? 'Refreshing…' : 'Refresh rates'}
              </Button>
              {ratesUpdatedAt ? (
                <span className="text-xs text-muted-foreground">
                  Updated {new Date(ratesUpdatedAt).toLocaleTimeString()}
                </span>
              ) : null}
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Preferences" description="Expense preferences and rates." contentClassName="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Expense preferences</p>
            <div className="space-y-2">
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.autoIncludePayer}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, autoIncludePayer: event.target.checked }))
                  }
                />
                <span>Automatically include payer in split</span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.showSettlements}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, showSettlements: event.target.checked }))
                  }
                />
                <span>Show settle-up recommendations</span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.notificationsEnabled}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, notificationsEnabled: event.target.checked }))
                  }
                />
                <span>Show in-app notifications</span>
              </label>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Currency rates</p>
                {ratesDate ? <p className="text-xs text-muted-foreground">As of {ratesDate}</p> : null}
              </div>
              <Button variant="outline" size="sm" onClick={() => loadRates(true)} disabled={loadingRates}>
                {loadingRates ? 'Refreshing…' : 'Refresh rates'}
              </Button>
            </div>
            <div className="grid gap-2 rounded-lg border border-border/60 bg-background/40 p-3 sm:grid-cols-2">
              {Object.keys(rates).length ? (
                Object.entries(rates).map(([code, rate]) => (
                  <div key={code} className="flex items-center justify-between text-sm">
                    <span className="font-semibold">{code}</span>
                    <span className="text-muted-foreground">{rate.toFixed(4)}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Loading rates…</p>
              )}
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

const sampleValueFor = (code: string, rates: Record<string, number>) => {
  const sampleBase = 1
  const rate = rates[code] ?? (code === 'USD' ? 1 : 0)
  return rate ? formatCurrency(sampleBase * rate, code) : `${code} — loading…`
}
