import React, { type FormEvent } from 'react'
import type { Group, Participant } from '@/types'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionCard } from '@/components/layout/SectionCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select } from '@/components/ui/select'

export const PeoplePage = ({
  nameInput,
  setNameInput,
  handleAddParticipant,
  participants,
  groups,
  activeGroupId,
  onGroupChange,
  onCreateGroup,
  onCreateInvite,
  onAcceptInvite,
  notify,
}: {
  nameInput: string
  setNameInput: React.Dispatch<React.SetStateAction<string>>
  handleAddParticipant: (event: FormEvent<HTMLFormElement>) => void
  participants: Participant[]
  groups: Group[]
  activeGroupId: string | null
  onGroupChange: (id: string | null) => void
  onCreateGroup: (name: string) => Promise<Group | null>
  onCreateInvite: (groupId: string) => Promise<{ code: string; expiresAt: string } | null>
  onAcceptInvite: (code: string) => Promise<Group | null>
  notify: (message: string) => void
}) => {
  const [newGroupName, setNewGroupName] = React.useState('')
  const [inviteCode, setInviteCode] = React.useState<string | null>(null)
  const [inviteExpires, setInviteExpires] = React.useState<string | null>(null)
  const [acceptCode, setAcceptCode] = React.useState('')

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

  const groupOptions = [{ id: null, name: 'Personal (only you)', memberCount: 1 }, ...groups]

  return (
    <div className="space-y-4">
      <PageHeader title="People" description="Add people to start splitting expenses." />
      <div className="max-w-2xl space-y-4">
        <SectionCard title="Group" description="People in this split">
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="active-group">Active group</Label>
              <Select
                id="active-group"
                value={activeGroupId ?? ''}
                onChange={(event) => onGroupChange(event.target.value || null)}
              >
                {groupOptions.map((group) => (
                  <option key={group.id ?? 'personal'} value={group.id ?? ''}>
                    {group.name}
                  </option>
                ))}
              </Select>
            </div>

            <form className="space-y-3" onSubmit={handleAddParticipant}>
              <Label className="sr-only" htmlFor="participant-name">
                Participant name
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="participant-name"
                  name="participant-name"
                  autoComplete="off"
                  placeholder="Add a person (e.g., Sam)"
                  value={nameInput}
                  onChange={(event) => setNameInput(event.target.value)}
                  className="flex-1"
                />
                <Button type="submit" className="sm:w-auto">
                  Add
                </Button>
              </div>
            </form>

            {participants.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participants.map((person) => (
                    <TableRow key={person.id}>
                      <TableCell className="font-medium">{person.name}</TableCell>
                      <TableCell className="text-right text-muted-foreground">—</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <EmptyState title="No one yet. Add a couple of names to start." />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Sharing" description="Invite other Splitwise users to this group">
          <div className="space-y-3">
            <form className="space-y-2" onSubmit={handleCreateGroup}>
              <Label htmlFor="new-group">Create a shared group</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="new-group"
                  placeholder="Trip to Tokyo"
                  value={newGroupName}
                  onChange={(event) => setNewGroupName(event.target.value)}
                  className="flex-1"
                />
                <Button type="submit" className="sm:w-auto">
                  Create
                </Button>
              </div>
            </form>

            <div className="rounded-lg border border-border/60 bg-background/40 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-foreground">Invite a member</p>
                  <p className="text-xs text-muted-foreground">
                    Generate a code and share it with someone who has an account.
                  </p>
                </div>
                <Button size="sm" variant="outline" type="button" onClick={handleInvite} disabled={!activeGroupId}>
                  Generate code
                </Button>
              </div>
              {inviteCode ? (
                <div className="rounded-md border border-dashed border-border/70 bg-background/50 px-3 py-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-foreground">{inviteCode}</span>
                    {inviteExpires ? (
                      <span className="text-xs text-muted-foreground">
                        Expires {new Date(inviteExpires).toLocaleDateString()}
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No active invite yet.</p>
              )}
            </div>

            <form className="space-y-2" onSubmit={handleAcceptInvite}>
              <Label htmlFor="accept-code">Join with an invite code</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="accept-code"
                  placeholder="Paste invite code"
                  value={acceptCode}
                  onChange={(event) => setAcceptCode(event.target.value)}
                  className="flex-1"
                />
                <Button type="submit" variant="secondary" className="sm:w-auto">
                  Join
                </Button>
              </div>
            </form>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
