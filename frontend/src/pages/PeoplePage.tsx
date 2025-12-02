import type { FormEvent } from 'react'
import type { Participant } from '../types'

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
  <div className="page">
    <section className="panel">
      <div className="panel__head">
        <div>
          <p className="eyebrow">Group</p>
          <h2>People in this split</h2>
        </div>
        <span className="badge">Members</span>
      </div>
      <form className="inline-form" onSubmit={handleAddParticipant}>
        <label className="sr-only" htmlFor="participant-name">
          Participant name
        </label>
        <div className="inline-form__controls">
          <input
            id="participant-name"
            name="participant-name"
            autoComplete="off"
            placeholder="Add a person (e.g., Sam)"
            value={nameInput}
            onChange={(event) => setNameInput(event.target.value)}
          />
          <button type="submit" className="primary">
            Add
          </button>
        </div>
      </form>
      {participants.length ? (
        <div className="person-list">
          {participants.map((person) => (
            <span key={person.id} className="person-pill">
              {person.name}
            </span>
          ))}
        </div>
      ) : (
        <p className="empty">No one yet. Add a couple of names to start.</p>
      )}
    </section>
  </div>
)
