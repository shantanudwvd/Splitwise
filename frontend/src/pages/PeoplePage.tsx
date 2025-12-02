import type { FormEvent } from 'react'
import type { Participant } from '../types'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Label } from '../components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert'

export const PeoplePage = ({
  nameInput,
  setNameInput,
  handleAddParticipant,
  participants,
}: {
  nameInput: string
  setNameInput: React.Dispatch<React.SetStateAction<string>>
  handleAddParticipant: (event: FormEvent<HTMLFormElement>) => void
  participants: Participant[]
}) => (
  <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
    <Card className="bg-card/80 border-border/60 shadow-lg">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Group</p>
          <CardTitle>People in this split</CardTitle>
        </div>
        <Badge variant="outline">Members</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-2" onSubmit={handleAddParticipant}>
          <div className="space-y-1">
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
              />
              <Button type="submit" className="sm:w-auto">
                Add
              </Button>
            </div>
          </div>
        </form>

        {participants.length ? (
          <div className="flex flex-wrap gap-2">
            {participants.map((person) => (
              <Badge key={person.id} variant="secondary" className="text-base">
                {person.name}
              </Badge>
            ))}
          </div>
        ) : (
          <Alert>
            <AlertTitle>No one yet</AlertTitle>
            <AlertDescription>Add a couple of names to start.</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  </div>
)
