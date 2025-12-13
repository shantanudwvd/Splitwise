import React from 'react'
import type { Preferences, User } from '@/types'
import { formatCurrency } from '@/utils/finance'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionCard } from '@/components/layout/SectionCard'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'

const currencyOptions = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'CHF', 'ZAR']
const timezoneOptions = [
  'UTC',
  '(GMT-05:00) New York',
  '(GMT+00:00) London',
  '(GMT+05:30) Chennai',
  '(GMT+08:00) Singapore',
  '(GMT+10:00) Sydney',
]
const languageOptions = ['English', 'Deutsch', 'Español', 'Français', 'हिन्दी']

export const ProfilePage = ({
  currentUser,
  preferences,
  setPreferences,
  onSavePreferences,
  onSaveProfile,
  onUploadAvatar,
}: {
  currentUser: User | null
  preferences: Preferences
  setPreferences: React.Dispatch<React.SetStateAction<Preferences>>
  onSavePreferences: (prefs: Preferences) => Promise<void>
  onSaveProfile: (updates: Partial<User>) => Promise<void>
  onUploadAvatar: (file: File) => Promise<void>
}) => {
  const [rates, setRates] = React.useState<Record<string, number>>({})
  const [ratesDate, setRatesDate] = React.useState<string | null>(null)
  const [loadingRates, setLoadingRates] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [phoneDraft, setPhoneDraft] = React.useState(currentUser?.phone ?? '')
  const [avatarUploading, setAvatarUploading] = React.useState(false)
  const [avatarFileName, setAvatarFileName] = React.useState<string | null>(null)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = React.useState<string | null>(null)
  const [avatarInputKey, setAvatarInputKey] = React.useState(0)
  const { toast } = useToast()

  React.useEffect(() => {
    setPhoneDraft(currentUser?.phone ?? '')
  }, [currentUser])

  React.useEffect(() => {
    return () => {
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl)
    }
  }, [avatarPreviewUrl])

  const handleAvatarChange: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0] ?? null
    setAvatarFileName(file?.name ?? null)

    if (!file) return

    setAvatarPreviewUrl(URL.createObjectURL(file))

    setAvatarUploading(true)
    try {
      await onUploadAvatar(file)
      toast({ description: 'Avatar updated.' })
    } catch (error) {
      toast({ description: (error as Error).message })
    } finally {
      setAvatarUploading(false)
      setAvatarInputKey((k) => k + 1)
      setAvatarFileName(null)
      setAvatarPreviewUrl(null)
    }
  }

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

  const handleSave = async () => {
    setSaving(true)
    await Promise.all([
      onSavePreferences(preferences),
      currentUser ? onSaveProfile({ phone: phoneDraft }) : Promise.resolve(),
    ])
    toast({ description: 'Preferences saved.' })
    setSaving(false)
  }

  return (
    <div className="space-y-12">
      <PageHeader title="Profile" description="Your account details and expense preferences." />

      <div className="space-y-12 max-w-5xl">
        <SectionCard
          title="ACCOUNT"
          description="Signed-in details and defaults."
          badge={
            <div className="border-2 border-black bg-white px-3 py-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">ACCOUNT</span>
            </div>
          }
          contentClassName="space-y-6"
        >
	          <div className="grid gap-6 border-2 border-black bg-white p-6 md:grid-cols-[200px,1fr]">
	            <div className="flex flex-col items-start gap-4" style={{ textAlign: 'left' }}>
	              <div className="aspect-square w-full max-w-[160px] overflow-hidden border-2 border-black bg-[#FF4F00]">
	                {avatarPreviewUrl || currentUser?.avatarUrl ? (
	                  <img
	                    src={avatarPreviewUrl ?? currentUser?.avatarUrl ?? ''}
	                    alt="Avatar"
	                    className="h-full w-full object-cover"
	                  />
	                ) : (
	                  <div className="flex h-full w-full items-center justify-center text-4xl font-black text-black">
	                    {(currentUser?.name?.trim()?.[0] ?? '?').toUpperCase()}
	                  </div>
	                )}
	              </div>
	              <label 
	                className="text-xs font-bold uppercase tracking-[0.08em] text-black" 
	                htmlFor="avatar-upload"
	              >
	                {avatarUploading ? 'UPLOADING…' : 'CHANGE AVATAR'}
	              </label>
	              <Input 
	                key={avatarInputKey}
	                id="avatar-upload" 
	                type="file" 
	                accept="image/*"
	                disabled={avatarUploading}
	                onChange={handleAvatarChange}
	                className="h-10 max-w-[160px] border-2 border-black bg-white text-xs font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
	              />
	              <p className="text-xs font-normal tracking-[-0.01em] text-black/60">
	                {avatarFileName ?? 'No file selected'}
	              </p>
	            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label 
                  htmlFor="account-name"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  YOUR NAME
                </Label>
                <Input
                  id="account-name"
                  value={currentUser?.name ?? ''}
                  readOnly
                  className="h-12 border-2 border-black bg-white/50 text-sm font-medium text-black/60"
                />
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="account-email"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  YOUR EMAIL ADDRESS
                </Label>
                <Input 
                  id="account-email" 
                  value={currentUser?.email ?? ''} 
                  readOnly 
                  className="h-12 border-2 border-black bg-white/50 text-sm font-medium text-black/60"
                />
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="account-phone"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  YOUR PHONE NUMBER
                </Label>
                <Input 
                  id="account-phone" 
                  placeholder="+1 555-555-5555"
                  value={phoneDraft}
                  onChange={(event) => setPhoneDraft(event.target.value)}
                  className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                />
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="account-password"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  YOUR PASSWORD
                </Label>
                <Input 
                  id="account-password" 
                  type="password" 
                  placeholder="********"
                  className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                />
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="currency"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  YOUR DEFAULT CURRENCY
                </Label>
                <select
                  id="currency"
                  value={preferences.currency}
                  onChange={(event) => setPreferences((prev) => ({ ...prev, currency: event.target.value }))}
                  className="h-12 w-full rounded-md border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                >
                  {currencyOptions.map((code) => (
                    <option key={code} value={code}>
                      {code} — {sampleValueFor(code, rates)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="timezone"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  YOUR TIME ZONE
                </Label>
                <select
                  id="timezone"
                  value={preferences.timezone}
                  onChange={(event) => setPreferences((prev) => ({ ...prev, timezone: event.target.value }))}
                  className="h-12 w-full rounded-md border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                >
                  {timezoneOptions.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="language"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                >
                  LANGUAGE
                </Label>
                <select
                  id="language"
                  value={preferences.language}
                  onChange={(event) => setPreferences((prev) => ({ ...prev, language: event.target.value }))}
                  className="h-12 w-full rounded-md border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                >
                  {languageOptions.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-black">
                  CONNECT
                </Label>
                <Button 
                  variant="outline" 
                  className="h-12 w-full border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
                >
                  CONNECT YOUR GOOGLE ACCOUNT
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t-2 border-black pt-6">
            <p className="text-xs font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              Live rates powered by frankfurter.app{ratesDate ? ` · ${ratesDate}` : ''}.
            </p>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => loadRates(true)} 
                disabled={loadingRates}
                className="h-10 border-2 border-black bg-white px-4 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white disabled:opacity-50"
              >
                {loadingRates ? 'REFRESHING…' : 'REFRESH RATES'}
              </Button>
              <Button
                size="sm"
                className="h-10 border-2 border-black bg-[#FF4F00] px-4 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'SAVING…' : 'SAVE'}
              </Button>
            </div>
          </div>
        </SectionCard>

        <SectionCard 
          title="NOTIFICATIONS" 
          description="Set how you'd like to stay in the loop." 
          contentClassName="space-y-6"
        >
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-4" style={{ textAlign: 'left' }}>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-black">GROUPS AND FRIENDS</p>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.notifyGroupAdds}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, notifyGroupAdds: event.target.checked }))
                  }
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  When someone adds me to a group
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox 
                  checked={preferences.notificationsEnabled} 
                  readOnly
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  When someone adds me as a friend
                </span>
              </label>
            </div>
            <div className="space-y-4" style={{ textAlign: 'left' }}>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-black">EXPENSES</p>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.notifyExpenseChanges}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, notifyExpenseChanges: event.target.checked }))
                  }
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  When an expense is added or edited
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox 
                  checked={preferences.notificationsEnabled} 
                  readOnly
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  When someone comments on an expense
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.autoIncludePayer}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, autoIncludePayer: event.target.checked }))
                  }
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  Include payer automatically
                </span>
              </label>
            </div>
            <div className="space-y-4" style={{ textAlign: 'left' }}>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-black">NEWS AND UPDATES</p>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.notifyNews}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, notifyNews: event.target.checked }))
                  }
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  Monthly summary of activity
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox
                  checked={preferences.allowSuggestions}
                  onChange={(event) =>
                    setPreferences((prev) => ({ ...prev, allowSuggestions: event.target.checked }))
                  }
                  className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
                />
                <span className="text-sm font-normal tracking-[-0.01em] text-black/80">
                  Major product news and updates
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-end border-t-2 border-black pt-6">
            <Button
              size="sm"
              className="h-10 border-2 border-black bg-[#FF4F00] px-4 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'SAVING…' : 'SAVE'}
            </Button>
          </div>
          <div className="border-t-2 border-black pt-6 space-y-6">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-black" style={{ textAlign: 'left' }}>
              PRIVACY & SECURITY
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button 
                variant="outline"
                className="h-12 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
              >
                YOUR APPS
              </Button>
              <Button 
                variant="outline"
                className="h-12 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
              >
                RECENT VISITS
              </Button>
              <Button 
                variant="outline"
                className="h-12 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
              >
                LOG OUT ON ALL DEVICES
              </Button>
              <Button 
                variant="outline"
                className="h-12 border-2 border-black bg-white text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white"
              >
                MANAGE YOUR BLOCKLIST
              </Button>
            </div>
            <label className="flex items-start gap-3 text-sm" style={{ textAlign: 'left' }}>
              <Checkbox
                checked={preferences.allowSuggestions}
                onChange={(event) =>
                  setPreferences((prev) => ({ ...prev, allowSuggestions: event.target.checked }))
                }
                className="border-2 border-black data-[state=checked]:bg-black data-[state=checked]:border-black"
              />
              <span className="text-sm font-normal leading-relaxed tracking-[-0.01em] text-black/80">
                Allow Splitwise to suggest me as a friend to other users
                <br />
                <span className="text-xs font-normal tracking-[-0.01em] text-black/60">
                  Splitwise will only recommend you to users who already have your email or phone number.
                </span>
              </span>
            </label>
            <div className="flex justify-end">
              <Button
                size="sm"
                className="h-10 border-2 border-black bg-[#FF4F00] px-4 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'SAVING…' : 'SAVE'}
              </Button>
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
