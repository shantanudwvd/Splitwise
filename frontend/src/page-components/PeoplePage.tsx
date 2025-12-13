import React, { type FormEvent } from 'react'
import type { Group, Participant } from '@/types'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionCard } from '@/components/layout/SectionCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TableCell, TableHead } from '@/components/ui/table'

export const PeoplePage = ({
  participants,
  groups,
  activeGroupId,
  onGroupChange,
  onCreateGroup,
  onCreateInvite,
  onInviteByEmail,
  onAcceptInvite,
  notify,
}: {
  participants: Participant[]
  groups: Group[]
  activeGroupId: string | null
  onGroupChange: (id: string | null) => void
  onCreateGroup: (name: string) => Promise<Group | null>
  onCreateInvite: (groupId: string) => Promise<{ code: string; expiresAt: string } | null>
  onInviteByEmail: (groupId: string, email: string) => Promise<{
    id: string
    email: string
    code: string
    status: string
    expiresAt: string
  } | null>
  onAcceptInvite: (code: string) => Promise<Group | null>
  notify: (message: string) => void
}) => {
  const [newGroupName, setNewGroupName] = React.useState('')
  const [inviteCode, setInviteCode] = React.useState<string | null>(null)
  const [inviteExpires, setInviteExpires] = React.useState<string | null>(null)
  const [acceptCode, setAcceptCode] = React.useState('')
  const [emailInvite, setEmailInvite] = React.useState('')
  const [sendingEmailInvite, setSendingEmailInvite] = React.useState(false)
  const [emailInvitations, setEmailInvitations] = React.useState<
    Array<{
      id: string
      email: string
      code: string
      status: string
      createdAt: string
      expiresAt: string
      group?: { id: string; name: string } | null
      inviter?: { id: string; name: string } | null
    }>
  >([])
  const [, setLoadingInvitations] = React.useState(false)

  const handleCreateGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const group = await onCreateGroup(newGroupName)
    if (group) {
      setNewGroupName('')
      setInviteCode(null)
      setInviteExpires(null)
    }
  }

  const handleInvite = async () => {
    if (!activeGroupId) {
      notify('Select a shared group to invite people.')
      return
    }
    const response = await onCreateInvite(activeGroupId)
    if (response) {
      setInviteCode(response.code)
      setInviteExpires(response.expiresAt)
      notify('Invite link generated.')
    }
  }

  const handleAcceptInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!acceptCode.trim()) return
    const joined = await onAcceptInvite(acceptCode.trim())
    if (joined) setAcceptCode('')
  }

  const handleEmailInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeGroupId) {
      notify('Select a shared group to invite people.')
      return
    }
    if (!emailInvite.trim()) {
      notify('Enter an email address.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(emailInvite.trim())) {
      notify('Invalid email format.')
      return
    }

    setSendingEmailInvite(true)
    try {
      const invitation = await onInviteByEmail(activeGroupId, emailInvite.trim())
      if (invitation) {
        setEmailInvite('')
        notify(`Invitation sent to ${invitation.email}`)
        // Reload invitations list
        loadEmailInvitations()
      }
    } finally {
      setSendingEmailInvite(false)
    }
  }

  const loadEmailInvitations = React.useCallback(async () => {
    if (!activeGroupId) {
      setEmailInvitations([])
      return
    }

    setLoadingInvitations(true)
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
      const token = window.localStorage.getItem('splitwise-token')
      const response = await fetch(`${API_URL}/invitations/pending`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })

      if (response.ok) {
        const data = await response.json()
        // Filter invitations for the active group
        const filtered = (data.invitations || []).filter(
          (inv: { group?: { id: string } | null }) => inv.group?.id === activeGroupId,
        )
        setEmailInvitations(filtered)
      }
    } catch (error) {
      console.error('Failed to load email invitations', error)
    } finally {
      setLoadingInvitations(false)
    }
  }, [activeGroupId])

  React.useEffect(() => {
    loadEmailInvitations()
  }, [loadEmailInvitations])

  const groupOptions = [{ id: null, name: 'Personal (only you)', memberCount: 1 }, ...groups]

  return (
    <div className="space-y-12">
      <PageHeader title="People" description="Invite people to join your group and start splitting expenses." />
      <div className="max-w-4xl space-y-12">
        <SectionCard title="GROUP" description="People in this split">
          <div className="space-y-6" style={{ textAlign: 'left' }}>
            <div className="space-y-2">
              <Label 
                htmlFor="active-group"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                ACTIVE GROUP
              </Label>
              <select
                id="active-group"
                value={activeGroupId ?? ''}
                onChange={(event) => onGroupChange(event.target.value || null)}
                className="h-12 w-full rounded-md border-2 border-black bg-white text-sm font-medium text-black focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
              >
                {groupOptions.map((group) => (
                  <option key={group.id ?? 'personal'} value={group.id ?? ''}>
                    {group.name.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {participants.length ? (
              <div className="border-2 border-black bg-white">
                <div className="grid grid-cols-[1fr,120px] border-b-2 border-black px-4 py-3">
                  <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                    NAME
                  </TableHead>
                  <TableHead className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                    BALANCE
                  </TableHead>
                </div>
                <div>
                  {participants.map((person, index) => (
                    <div
                      key={person.id}
                      className={`grid grid-cols-[1fr,120px] px-4 py-4 ${
                        index < participants.length - 1 ? 'border-b border-black' : ''
                      }`}
                    >
                      <TableCell className="text-sm font-bold uppercase tracking-[0.08em] text-black" style={{ textAlign: 'left' }}>
                        {person.name.toUpperCase()}
                      </TableCell>
                      <TableCell className="text-sm font-normal text-black/60" style={{ textAlign: 'left' }}>
                        —
                      </TableCell>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState title="No one yet. Invite people to join this group and they'll appear here once they sign up." />
            )}
          </div>
        </SectionCard>

        <SectionCard title="SHARING" description="Invite other Splitwise users to this group">
          <div className="space-y-6" style={{ textAlign: 'left' }}>
            <form className="space-y-3" onSubmit={handleCreateGroup}>
              <Label 
                htmlFor="new-group"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                CREATE A SHARED GROUP
              </Label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  id="new-group"
                  placeholder="Trip to Tokyo"
                  value={newGroupName}
                  onChange={(event) => setNewGroupName(event.target.value)}
                  className="h-12 flex-1 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                />
                <Button 
                  type="submit" 
                  className="h-12 border-2 border-black bg-[#FF4F00] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 sm:w-auto"
                >
                  CREATE
                </Button>
              </div>
            </form>

            <div className="border-2 border-black bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div style={{ textAlign: 'left' }}>
                  <p className="text-sm font-bold uppercase tracking-[0.08em] text-black">INVITE A MEMBER</p>
                  <p className="mt-2 text-xs font-normal leading-relaxed tracking-[-0.01em] text-black/60">
                    Generate a code and share it with someone who has an account.
                  </p>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  type="button" 
                  onClick={handleInvite} 
                  disabled={!activeGroupId}
                  className="h-10 border-2 border-black bg-white px-4 text-xs font-semibold uppercase tracking-[0.08em] text-black hover:bg-black hover:text-white disabled:opacity-50"
                >
                  GENERATE CODE
                </Button>
              </div>
              {inviteCode ? (
                <div className="border-2 border-dashed border-black bg-white p-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-sm font-bold uppercase tracking-[0.08em] text-black">
                      {inviteCode}
                    </span>
                    {inviteExpires ? (
                      <span className="text-xs font-normal tracking-[-0.01em] text-black/60">
                        Expires {new Date(inviteExpires).toLocaleDateString()}
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : (
                <p className="text-xs font-normal tracking-[-0.01em] text-black/60">
                  No active invite yet.
                </p>
              )}
            </div>

            <div className="border-2 border-black bg-white p-6 space-y-4">
              <div style={{ textAlign: 'left' }}>
                <p className="text-sm font-bold uppercase tracking-[0.08em] text-black">INVITE BY EMAIL</p>
                <p className="mt-2 text-xs font-normal leading-relaxed tracking-[-0.01em] text-black/60">
                  Send an invitation email to someone. They'll receive a link to sign up and join this group.
                </p>
              </div>
              <form className="space-y-3" onSubmit={handleEmailInvite}>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={emailInvite}
                    onChange={(event) => setEmailInvite(event.target.value)}
                    className="h-12 flex-1 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                    disabled={!activeGroupId || sendingEmailInvite}
                  />
                  <Button
                    type="submit"
                    disabled={!activeGroupId || sendingEmailInvite || !emailInvite.trim()}
                    className="h-12 border-2 border-black bg-[#FF4F00] px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#FF4F00]/90 disabled:opacity-50 sm:w-auto"
                  >
                    {sendingEmailInvite ? 'SENDING…' : 'SEND INVITE'}
                  </Button>
                </div>
              </form>
              {emailInvitations.length > 0 && (
                <div className="mt-6 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black" style={{ textAlign: 'left' }}>
                    PENDING EMAIL INVITATIONS
                  </p>
                  <div className="space-y-2">
                    {emailInvitations.map((inv) => (
                      <div
                        key={inv.id}
                        className="border-2 border-black bg-white p-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div style={{ textAlign: 'left' }}>
                            <p className="text-sm font-bold uppercase tracking-[0.08em] text-black">
                              {inv.email.toUpperCase()}
                            </p>
                            <p className="mt-1 text-xs font-normal tracking-[-0.01em] text-black/60">
                              Sent {new Date(inv.createdAt).toLocaleDateString()} · Expires{' '}
                              {new Date(inv.expiresAt).toLocaleDateString()}
                            </p>
                            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-black/60">
                              Status: {inv.status.toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form className="space-y-3" onSubmit={handleAcceptInvite}>
              <Label 
                htmlFor="accept-code"
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-black"
              >
                JOIN WITH AN INVITE CODE
              </Label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  id="accept-code"
                  placeholder="Paste invite code"
                  value={acceptCode}
                  onChange={(event) => setAcceptCode(event.target.value)}
                  className="h-12 flex-1 border-2 border-black bg-white text-sm font-medium text-black placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#FF4F00] focus-visible:ring-offset-0"
                />
                <Button 
                  type="submit" 
                  variant="secondary" 
                  className="h-12 border-2 border-black bg-black px-6 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-black/90 sm:w-auto"
                >
                  JOIN
                </Button>
              </div>
            </form>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
