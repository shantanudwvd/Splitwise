import React, { useEffect, useState, type FormEvent } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Label } from '../components/ui/label'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

type InviteDetails = {
  invitation: {
    code: string
    email: string
    expiresAt: string
  }
  group: {
    id: string
    name: string
  }
  inviter: {
    id: string
    name: string
  }
}

export const InvitePage = ({
  authForm,
  setAuthForm,
  onAuthSubmit,
  note,
}: {
  authForm: { name: string; email: string; password: string }
  setAuthForm: React.Dispatch<
    React.SetStateAction<{ name: string; email: string; password: string }>
  >
  onAuthSubmit: (event: FormEvent<HTMLFormElement>, inviteCode?: string) => void
  note: string
}) => {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const [inviteDetails, setInviteDetails] = useState<InviteDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [signingUp, setSigningUp] = useState(false)

  useEffect(() => {
    const fetchInviteDetails = async () => {
      if (!code) {
        setError('Invalid invitation code')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`${API_URL}/invite/${code}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.message || 'Invitation not found or expired')
          setLoading(false)
          return
        }

        setInviteDetails(data)
        // Pre-fill email if available
        if (data.invitation?.email) {
          setAuthForm((prev) => ({ ...prev, email: data.invitation.email }))
        }
      } catch (err) {
        setError('Failed to load invitation details')
        console.error('Failed to fetch invite details', err)
      } finally {
        setLoading(false)
      }
    }

    fetchInviteDetails()
  }, [code, setAuthForm])

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSigningUp(true)
    try {
      await onAuthSubmit(event, code)
      // Navigation will be handled by parent component
    } catch (err) {
      // Error handling is done in parent
    } finally {
      setSigningUp(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center px-6 py-16">
        <Card className="border-2 border-black bg-white">
          <CardContent className="p-8">
            <p className="text-sm font-normal tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              Loading invitation…
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !inviteDetails) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center px-6 py-16">
        <Card className="border-2 border-black bg-white">
          <CardHeader className="border-b-2 border-black p-6">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-black" style={{ textAlign: 'left' }}>
              INVITATION NOT FOUND
            </h1>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-base font-normal leading-relaxed tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              {error || 'This invitation link is invalid or has expired.'}
            </p>
            <Button
              onClick={() => navigate('/login')}
              className="mt-6 h-12 border-2 border-black bg-[#FF4F00] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90"
            >
              GO TO LOGIN
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-[900px]">
        <div className="grid gap-12 md:grid-cols-[1.2fr,1fr] md:gap-16">
          {/* Left: Invitation details */}
          <div className="flex flex-col justify-center" style={{ textAlign: 'left' }}>
            <div className="mb-6 flex items-center gap-4">
              <div className="h-4 w-4 bg-[#FF4F00]" />
              <span className="text-2xl font-bold tracking-[-0.02em] text-black">SPLITWISE</span>
            </div>
            <h1 className="mb-6 text-5xl font-bold leading-[1.1] tracking-[-0.02em] text-black md:text-6xl" style={{ textAlign: 'left' }}>
              YOU'RE INVITED
            </h1>
            <div className="mb-6 border-2 border-black bg-white p-6">
              <p className="mb-4 text-base font-normal leading-relaxed tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
                <strong className="font-bold text-black">{inviteDetails.inviter.name}</strong> has invited you to join the expense group
              </p>
              <p className="text-2xl font-bold uppercase tracking-[0.08em] text-black" style={{ textAlign: 'left' }}>
                {inviteDetails.group.name}
              </p>
            </div>
            <p className="text-lg font-normal leading-relaxed tracking-[-0.01em] text-black/60" style={{ textAlign: 'left' }}>
              Create your account to accept the invitation and start managing shared expenses together.
            </p>
            {note ? (
              <div className="mt-8 border-2 border-black bg-[#FF4F00] p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.08em] text-white" style={{ textAlign: 'left' }}>
                  {note.toUpperCase()}
                </p>
              </div>
            ) : null}
          </div>

          {/* Right: Signup form */}
          <Card className="border-2 border-black bg-white">
            <CardHeader className="border-b-2 border-black p-6">
              <h2 className="text-xl font-bold tracking-[-0.02em] text-black" style={{ textAlign: 'left' }}>
                CREATE ACCOUNT
              </h2>
            </CardHeader>
            <CardContent className="p-6">
              <form className="space-y-6" onSubmit={handleSignup} style={{ textAlign: 'left' }}>
                <div className="space-y-2">
                  <Label
                    htmlFor="invite-name"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                  >
                    NAME
                  </Label>
                  <Input
                    id="invite-name"
                    name="name"
                    placeholder="Your name"
                    value={authForm.name}
                    onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                    className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="invite-email"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                  >
                    EMAIL
                  </Label>
                  <Input
                    id="invite-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={authForm.email}
                    onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                    className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="invite-password"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
                  >
                    PASSWORD
                  </Label>
                  <Input
                    id="invite-password"
                    type="password"
                    name="password"
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    value={authForm.password}
                    onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                    className="h-12 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                    required
                    minLength={6}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={signingUp}
                  className="h-12 w-full border-2 border-black bg-[#FF4F00] text-sm font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50"
                >
                  {signingUp ? 'CREATING ACCOUNT…' : 'CREATE ACCOUNT & ACCEPT INVITATION'}
                </Button>
                <p className="text-xs font-normal tracking-[-0.01em] text-black/50">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="font-semibold text-black underline"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

